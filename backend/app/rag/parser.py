import logging
import subprocess
from contextlib import contextmanager
from functools import lru_cache
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

import httpx
import pymupdf
from docling.datamodel.base_models import InputFormat
from docling.datamodel.pipeline_options import (
    PdfPipelineOptions,
    RapidOcrOptions,
)
from docling.document_converter import (
    DocumentConverter,
    PdfFormatOption,
)
from docling_core.types.doc import DocItemLabel
from google.genai import errors
from langsmith import traceable

from app.models.resource import Resource
from app.rag.normalizer import normalize_document
from app.rag.vision import (
    extract_page_content,
    extract_picture_content,
)
from app.services.file_validation import (
    ALLOWED_EXTENSIONS,
    validate_pdf,
)
from app.services.storage import download_file, upload_file

logger = logging.getLogger(__name__)


# 1. DOCUMENT RETRIEVAL AND PDF CONVERSION


# measure object storage download latency
@traceable(name="Document Storage Download")
def download_document(
    storage_key: str,
    file_path: Path,
) -> None:

    download_file(storage_key, str(file_path))


# download the approved document from object storage
# temporary directory is automatically deleted after processing
@contextmanager
def retrieve_document(resource: Resource):

    extension = Path(resource.file_name).suffix.lower()

    # prevent unsupported formats from entering the pipeline
    if extension not in ALLOWED_EXTENSIONS:
        raise ValueError(f"Unsupported resource format: {extension}")

    with TemporaryDirectory() as temp_dir:
        file_path = Path(temp_dir) / f"document{extension}"

        download_document(resource.storage_key, file_path)

        # verify the document was successfully downloaded
        if not file_path.is_file() or file_path.stat().st_size == 0:
            raise ValueError("Downloaded file is missing or empty")

        yield file_path


# convert non-pdf documents into a common pdf format
# keep the converted file inside the temporary directory
@traceable(name="PDF Conversion")
def convert_to_pdf(file_path: Path) -> Path:

    # original pdf files are already validated during upload
    if file_path.suffix.lower() == ".pdf":
        return file_path

    output_path = file_path.with_suffix(".pdf")
    profile_path = file_path.parent / "libreoffice_profile"

    # use a separate libreoffice profile for each conversion
    result = subprocess.run(
        [
            "libreoffice",
            f"-env:UserInstallation={profile_path.as_uri()}",
            "--headless",
            "--convert-to",
            "pdf",
            "--outdir",
            str(file_path.parent),
            str(file_path),
        ],
        capture_output=True,
        text=True,
        timeout=120,
        check=True,
    )

    if not output_path.exists() or output_path.stat().st_size == 0:
        raise ValueError(f"PDF conversion failed: {result.stderr}")

    # validate only the newly generated pdf
    validate_pdf(output_path)

    return output_path


# 2. PDF INSPECTION AND EARLY PAGE ROUTING


# inspect the pdf before passing it to docling
# pymupdf checks native text and image coverage of each page
# this does not perform ocr or understand the document content
@traceable(name="PyMuPDF Page Inspection")
def inspect_pdf_pages(file_path: Path) -> dict:

    pages = {}

    with pymupdf.open(file_path) as pdf:
        for index, page in enumerate(pdf):
            native_text = page.get_text().strip()
            page_area = page.rect.get_area()

            image_area = 0.0

            # calculate the approximate area occupied by images
            for image in page.get_image_info():
                rect = pymupdf.Rect(image["bbox"])
                image_area += (rect & page.rect).get_area()

            image_ratio = min(image_area / page_area, 1.0) if page_area > 0 else 0.0

            # preserve original page number starting from 1
            pages[index + 1] = {
                "native_text_length": len(native_text),
                "image_ratio": image_ratio,
            }

    return pages


# determine whether to use docling or vision
# image dominant pages skip docling and go directly to vision
# this avoids unnecessary ocr processing
@traceable(name="Page Classification")
def classify_pdf_pages(source_pages: dict) -> dict:

    routes = {}

    for page_no, info in source_pages.items():
        if info["image_ratio"] >= 0.5:
            routes[page_no] = "vision_page"
        else:
            routes[page_no] = "docling"

    return routes


# group consecutive pages to reduce repeated docling calls
# example: [1, 2, 3, 6, 7] -> [(1, 3), (6, 7)]
def group_page_ranges(
    page_numbers: list[int],
) -> list[tuple[int, int]]:

    if not page_numbers:
        return []

    page_numbers = sorted(set(page_numbers))

    ranges = []
    start = previous = page_numbers[0]

    for page in page_numbers:
        if page == start and page == previous:
            continue

        if page != previous + 1:
            ranges.append((start, previous))
            start = page

        previous = page

    ranges.append((start, previous))

    return ranges


# 3. DOCLING CONFIGURATION AND DOCUMENT PARSING


# reuse the converter instead of repeatedly initializing models
# define the document parsing configuration
@lru_cache(maxsize=1)
@traceable(name="Docling Converter Initialization")
def get_document_converter() -> DocumentConverter:

    options = PdfPipelineOptions()

    # OCR configuration for pages containing image based text
    options.do_ocr = True
    options.ocr_options = RapidOcrOptions(
        backend="onnxruntime",
        force_full_page_ocr=False,
    )

    # table detection and structure preservation
    options.do_table_structure = True
    options.table_structure_options.do_cell_matching = True

    # mathematical formula extraction
    options.do_formula_enrichment = True

    # picture extraction
    options.generate_picture_images = True
    options.images_scale = 2.0

    # picture classification to identify irrelevant visuals
    options.do_picture_classification = True

    # gemini handles visual descriptions separately
    options.do_picture_description = False

    return DocumentConverter(
        format_options={InputFormat.PDF: PdfFormatOption(pipeline_options=options)}
    )


# parse the entire pdf if page range is not provided
# otherwise parse only the selected range of pages
@traceable(name="Docling PDF Extraction")
def parse_pdf(
    file_path: Path,
    page_range: tuple[int, int] | None = None,
):

    converter = get_document_converter()

    if page_range is None:
        result = converter.convert(file_path)

    else:
        result = converter.convert(
            file_path,
            page_range=page_range,
        )

    return result.document


# 4. STRUCTURED CONTENT EXTRACTION FROM DOCLING


# extract tables
# preserve markdown, structured table data and original page numbers
@traceable(name="Table Extraction")
def extract_tables(document) -> list[dict]:

    tables = []

    for index, table in enumerate(document.tables):
        tables.append(
            {
                "table_index": index,
                "page_numbers": sorted({prov.page_no for prov in table.prov}),
                "markdown": table.export_to_markdown(doc=document),
                "structure": table.data.model_dump(mode="json"),
            }
        )

    return tables


# extract mathematical formulas
# preserve latex content with page references
@traceable(name="Formula Extraction")
def extract_formulas(document) -> list[dict]:

    formulas = []

    for item, _ in document.iterate_items():
        if item.label == DocItemLabel.FORMULA:
            formulas.append(
                {
                    "latex": item.text,
                    "page_numbers": sorted({prov.page_no for prov in item.prov}),
                }
            )

    return formulas


# preserve the original location of an extracted element
# bounding boxes allow us to locate the element in the original page
def extract_provenance(item) -> list[dict]:

    return [
        {
            "page_number": prov.page_no,
            "bbox": prov.bbox.model_dump(mode="json"),
        }
        for prov in getattr(item, "prov", [])
    ]


# determine whether a picture requires vision processing
def requires_picture_vision(picture) -> bool:

    # get the classification metadata from docling
    meta = picture.meta

    if meta is None or meta.classification is None:
        return True

    predictions = meta.classification.predictions

    # if classification is unavailable use vision
    if not predictions:
        return True

    # get the prediction with the highest confidence
    prediction = max(
        predictions,
        key=lambda item: item.confidence,
    )

    # ignore confidently classified logos
    return not (prediction.class_name == "logo" and prediction.confidence >= 0.70)


# extract relevant visual elements
# preserve picture metadata, caption, image and page references
@traceable(name="Picture Extraction")
def extract_pictures(document) -> list[dict]:

    pictures = []

    for index, picture in enumerate(document.pictures):
        # exclude confidently classified logos
        if not requires_picture_vision(picture):
            continue

        pictures.append(
            {
                "picture_index": index,
                "element_ref": picture.self_ref,
                "page_numbers": sorted({prov.page_no for prov in picture.prov}),
                "source_locations": extract_provenance(picture),
                "caption": picture.caption_text(document),
                "metadata": picture.model_dump(
                    mode="json",
                    exclude={"image"},
                ),
                "image": picture.get_image(document),
            }
        )

    return pictures


# 5. QUALITY ASSESSMENT OF DOCLING PROCESSED PAGES


# determine which pages or pictures require gemini vision
# combine original pdf characteristics and docling extracted content
# this is a heuristic check, not a guarantee of extraction accuracy
@traceable(name="Extraction Quality Assessment")
def assess_document_quality(
    document,
    source_pages: dict,
) -> list[dict]:

    # initialize the assessment data for each selected page
    pages = {
        page_no: {
            "page_number": page_no,
            "text": [],
            "picture_count": 0,
            "issues": [],
        }
        for page_no in source_pages
    }

    # step 1: collect all the elements extracted by docling
    for item, _ in document.iterate_items():
        # provenance identifies the original page of the element
        page_numbers = {prov.page_no for prov in getattr(item, "prov", [])}

        for page_no in page_numbers:
            if page_no not in pages:
                continue

            page = pages[page_no]
            text = getattr(item, "text", "") or ""

            # collect extracted text belonging to the page
            if text.strip():
                page["text"].append(text)

            # count only pictures that require vision processing
            if item.label == DocItemLabel.PICTURE and requires_picture_vision(item):
                page["picture_count"] += 1

            # check whether detected formulas have content
            if item.label == DocItemLabel.FORMULA and not text.strip():
                page["issues"].append("empty_formula")

    # step 2: evaluate pages after collecting all the elements
    assessments = []

    for page_no, page in pages.items():
        source = source_pages[page_no]

        text = "\n".join(page.pop("text"))
        issues = page["issues"]

        # preserve original pdf information for reference
        native_length = source["native_text_length"]
        image_ratio = source["image_ratio"]

        # check whether sufficient text is extracted
        if len(text.strip()) < 50:
            issues.append("low_text_content")

        # check for unicode replacement characters
        if "\ufffd" in text:
            issues.append("invalid_characters")

        # check whether docling missed the expected page
        if page_no not in document.pages:
            issues.append("missing_page")

        # step 3: decide whether vision fallback is needed
        if issues:
            action = "vision_page"

        elif page["picture_count"] > 0:
            action = "vision_picture"

        else:
            action = "accept"

        # store the final assessment result
        page.update(
            {
                "native_text_length": native_length,
                "image_ratio": image_ratio,
                "text_length": len(text),
                "issues": list(dict.fromkeys(issues)),
                "action": action,
                "needs_review": action != "accept",
            }
        )

        assessments.append(page)

    # step 4: return assessments after evaluating all pages
    return assessments


# 6. GEMINI VISION FALLBACK PROCESSING


# process the pages and pictures flagged during assessment
@traceable(name="Vision Fallback Processing")
def process_vision_fallback(
    file_path: Path,
    documents: list,
    assessments: list[dict],
) -> dict:

    vision_results = {}

    # process only pages that require vision
    for assessment in assessments:
        page_no = assessment["page_number"]
        action = assessment["action"]

        logger.debug(
            "Page %s: %s | Issues: %s",
            page_no,
            action,
            assessment["issues"],
        )

        # docling extraction is sufficient
        if action == "accept":
            continue

        # process individual pictures when possible
        if action == "vision_picture":
            pictures = []

            for document in documents:
                if page_no not in document.pages:
                    continue

                # provide surrounding academic context to gemini
                # reuse the same context for pictures on this page
                page_context = document.export_to_markdown(page_no=page_no)

                for index, picture in enumerate(document.pictures):
                    page_numbers = {prov.page_no for prov in picture.prov}

                    if page_no not in page_numbers:
                        continue

                    # skip unnecessary pictures such as logos
                    if not requires_picture_vision(picture):
                        continue

                    image = picture.get_image(document)

                    # record missing picture images
                    if image is None:
                        pictures.append(
                            {
                                "picture_index": index,
                                "status": "failed",
                                "error": "Picture image unavailable",
                            }
                        )

                        continue

                    # extract picture content using gemini
                    try:
                        content = extract_picture_content(
                            image,
                            page_context=page_context,
                        )

                        pictures.append(
                            {
                                "picture_index": index,
                                "status": "completed",
                                "content": content,
                            }
                        )

                    # record failures and continue remaining pictures
                    except (
                        errors.APIError,
                        httpx.TransportError,
                        ValueError,
                    ) as exc:
                        logger.warning(
                            "Vision failed on page %s, picture %s: %s",
                            page_no,
                            index,
                            exc,
                        )

                        pictures.append(
                            {
                                "picture_index": index,
                                "status": "failed",
                                "error": str(exc),
                            }
                        )

            # preserve successful and failed picture results
            if pictures:
                failed_count = sum(
                    picture["status"] == "failed" for picture in pictures
                )

                if failed_count == len(pictures):
                    status = "failed"

                elif failed_count:
                    status = "partial"

                else:
                    status = "completed"

                vision_results[page_no] = {
                    "type": "pictures",
                    "status": status,
                    "pictures": pictures,
                }

                continue

            # fallback to full page if no pictures were found
            action = "vision_page"

        # process the entire page using gemini
        if action == "vision_page":
            try:
                content = extract_page_content(
                    file_path,
                    page_no,
                )

                vision_results[page_no] = {
                    "type": "full_page",
                    "status": "completed",
                    "content": content,
                }

            # record failures and continue remaining pages
            except (
                errors.APIError,
                httpx.TransportError,
                ValueError,
            ) as exc:
                logger.warning(
                    "Vision failed on page %s: %s",
                    page_no,
                    exc,
                )

                vision_results[page_no] = {
                    "type": "full_page",
                    "status": "failed",
                    "error": str(exc),
                }

    return vision_results


# 7. MAIN DOCUMENT PROCESSING PIPELINE


# upload converted pdf for future citations
@traceable(name="Converted PDF Upload")
def store_converted_document(
    resource_id: int,
    file_path: Path,
) -> str:

    pdf_content = file_path.read_bytes()
    file_hash = sha256(pdf_content).hexdigest()

    storage_key = f"converted/{resource_id}/{file_hash}.pdf"

    upload_file(
        storage_key=storage_key,
        content=pdf_content,
        content_type="application/pdf",
    )

    return storage_key


# download -> convert -> inspect -> classify -> parse
# -> assess -> vision fallback -> normalize -> return
@traceable(name="ScholarSpace Document Parsing")
def parse_resource(
    resource: Resource,
    store_visuals: bool = False,
    store_converted_pdf: bool = False,
) -> list[dict]:

    # original document validation is handled during upload
    with retrieve_document(resource) as file_path:
        original_is_pdf = file_path.suffix.lower() == ".pdf"

        # convert supported non-pdf documents into pdf
        file_path = convert_to_pdf(file_path)

        # step 1: inspect the pdf using pymupdf
        source_pages = inspect_pdf_pages(file_path)

        # step 2: determine the processing route for each page
        routes = classify_pdf_pages(source_pages)

        # collect pages that should be processed by docling
        docling_pages = [
            page_no for page_no, route in routes.items() if route == "docling"
        ]

        # collect pages that should directly go to gemini vision
        vision_pages = [
            page_no for page_no, route in routes.items() if route == "vision_page"
        ]

        documents = []
        assessments = []

        # step 3: group consecutive docling pages
        # and process only the selected page ranges
        for start, end in group_page_ranges(docling_pages):
            document = parse_pdf(
                file_path,
                page_range=(start, end),
            )

            # pass only the source metadata of the selected pages
            # intentionally skipped pages should not be marked missing
            selected_source_pages = {
                page_no: source_pages[page_no] for page_no in range(start, end + 1)
            }

            # step 4: assess the quality of docling extracted content
            # determine whether additional vision processing is needed
            page_assessments = assess_document_quality(
                document,
                selected_source_pages,
            )

            documents.append(document)
            assessments.extend(page_assessments)

        # step 5: prepare assessment records for pages
        # that were directly routed to vision without docling
        for page_no in vision_pages:
            assessments.append(
                {
                    "page_number": page_no,
                    **source_pages[page_no],
                    "issues": ["image_dominant_page"],
                    "action": "vision_page",
                    "needs_review": True,
                }
            )

        # step 6: restore the original document page order
        assessments.sort(key=lambda item: item["page_number"])

        # step 7: process pages and pictures that require vision
        vision_results = process_vision_fallback(
            file_path,
            documents,
            assessments,
        )

        # step 8: collect structured elements from docling
        extracted = [
            {
                "document": document,
                "tables": extract_tables(document),
                "formulas": extract_formulas(document),
                "pictures": extract_pictures(document),
            }
            for document in documents
        ]

        # step 9: combine both extraction methods
        # into standardized page records
        pages = normalize_document(
            resource=resource,
            file_path=file_path,
            extracted=extracted,
            assessments=assessments,
            vision_results=vision_results,
            store_visuals=store_visuals,
        )

        # step 10: preserve the pdf used for parsing and citations
        pdf_storage_key = resource.storage_key if original_is_pdf else None

        # upload converted pdf only when storage is enabled
        if not original_is_pdf and store_converted_pdf:
            pdf_storage_key = store_converted_document(
                resource.id,
                file_path,
            )

        # preserve original and converted document references
        for page in pages:
            page["source_location"]["pdf_storage_key"] = pdf_storage_key

            page["source_location"]["location_type"] = (
                "original_pdf" if original_is_pdf else "converted_pdf"
            )

        return pages
