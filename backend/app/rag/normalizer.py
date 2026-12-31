from hashlib import sha256
from io import BytesIO
from math import ceil, floor
from pathlib import Path

from botocore.exceptions import BotoCoreError, ClientError
from langsmith import traceable
from PIL import Image

from app.models.resource import Resource
from app.rag.vision import render_pdf_page
from app.services.storage import upload_file


# preserve the original document reference for citations
def build_source_location(
    resource: Resource,
    page_number: int,
) -> dict:

    return {
        "resource_id": resource.id,
        "storage_key": resource.storage_key,
        "file_name": resource.file_name,
        "page_number": page_number,
    }


# create a common structure for every processed page
def create_normalized_page(
    resource: Resource,
    page_number: int,
    content: str,
    extraction_method: str,
    status: str = "completed",
) -> dict:

    return {
        "page_number": page_number,
        "content": content,
        "elements": {
            "tables": [],
            "formulas": [],
            "pictures": [],
        },
        "source_location": build_source_location(
            resource,
            page_number,
        ),
        "extraction_method": extraction_method,
        "status": status,
    }


# standardize mathematical formulas from docling and gemini
def normalize_formulas(
    formulas: list[dict],
    page_number: int,
) -> list[dict]:

    normalized = []

    for formula in formulas:
        latex = (formula.get("latex") or "").strip()

        # remove surrounding latex delimiters
        for start, end in [
            ("$$", "$$"),
            (r"\[", r"\]"),
            (r"\(", r"\)"),
            ("$", "$"),
        ]:
            if (
                latex.startswith(start)
                and latex.endswith(end)
                and len(latex) >= len(start) + len(end)
            ):
                latex = latex[len(start) : -len(end)].strip()
                break

        # skip empty formulas
        if not latex:
            continue

        # preserve original mathematical representation
        normalized.append(
            {
                "latex": latex,
                "page_numbers": formula.get("page_numbers") or [page_number],
            }
        )

    return normalized


# crop a figure using gemini coordinates relative to the rendered page
def crop_normalized_box(
    image: Image.Image,
    box: list[int],
) -> Image.Image:

    if len(box) != 4:
        raise ValueError("Missing or invalid bounding box")

    ymin, xmin, ymax, xmax = box

    if not (0 <= xmin < xmax <= 1000 and 0 <= ymin < ymax <= 1000):
        raise ValueError("Bounding box outside valid range")

    width, height = image.size

    return image.crop(
        (
            floor(xmin / 1000 * width),
            floor(ymin / 1000 * height),
            ceil(xmax / 1000 * width),
            ceil(ymax / 1000 * height),
        )
    )


# upload only academically relevant visual images
@traceable(name="Visual Storage Upload")
def store_visual(
    resource_id: int,
    page_number: int,
    image: Image.Image,
) -> str:

    with BytesIO() as buffer:
        image.save(buffer, format="PNG")
        content = buffer.getvalue()

    image_hash = sha256(content).hexdigest()

    storage_key = f"visuals/{resource_id}/{page_number}/{image_hash}.png"

    upload_file(
        storage_key=storage_key,
        content=content,
        content_type="image/png",
    )

    return storage_key


# normalize a visual and store its image only when necessary
def normalize_visual(
    resource: Resource,
    page_number: int,
    visual_id: str,
    result: dict,
    source_locations: list[dict],
    image: Image.Image | None,
    store_visuals: bool,
    caption: str = "",
) -> dict | None:

    data = result.get("content") or {}

    category = data.get("category", "uncertain")

    # discard irrelevant decorative content
    if category == "ignore":
        return None

    visual = {
        "visual_id": visual_id,
        "page_number": page_number,
        "category": category,
        "visual_type": data.get("visual_type"),
        "caption": caption,
        "content": data.get("content", ""),
        "reason": data.get("reason"),
        "source_locations": source_locations,
        "storage_key": None,
        "status": result.get("status", "failed"),
        "error": result.get("error"),
    }

    # preserve failed extraction information
    if visual["status"] != "completed":
        return visual

    # flag ambiguous academic content for review
    if category == "uncertain":
        visual["status"] = "needs_review"

    # preserve images whose visual structure carries meaning
    if category == "preserve_visual":
        if image is None:
            visual["status"] = "needs_review"
            visual["error"] = "Original crop unavailable"

        elif store_visuals:
            try:
                visual["storage_key"] = store_visual(
                    resource.id,
                    page_number,
                    image,
                )

            except (BotoCoreError, ClientError, OSError) as exc:
                visual["status"] = "needs_review"
                visual["error"] = str(exc)

    return visual


# normalize figures detected during full-page gemini extraction
def normalize_page_figures(
    resource: Resource,
    file_path: Path,
    page_number: int,
    figures: list[dict],
    store_visuals: bool,
) -> list[dict]:

    pictures = []

    # render the page only when a visual requires cropping
    page_image = None

    try:
        for index, figure in enumerate(figures):
            if figure["category"] == "ignore":
                continue

            image = None
            box = figure.get("box_2d") or []

            if figure["category"] == "preserve_visual" and len(box) == 4:
                # reuse the rendered image for all figures on this page
                if page_image is None:
                    page_image = Image.open(
                        BytesIO(render_pdf_page(file_path, page_number))
                    )

                try:
                    image = crop_normalized_box(
                        page_image,
                        box,
                    )
                except ValueError:
                    image = None

            try:
                visual = normalize_visual(
                    resource=resource,
                    page_number=page_number,
                    visual_id=f"{resource.id}_{page_number}_g{index}",
                    result={
                        "content": figure,
                        "status": "completed",
                    },
                    source_locations=[
                        {
                            "page_number": page_number,
                            "box_2d": box,
                            "coordinate_system": "normalized_1000_yxyx",
                        }
                    ],
                    image=image,
                    store_visuals=store_visuals,
                    caption=figure.get("caption") or "",
                )

                if visual:
                    pictures.append(visual)

            finally:
                # release the temporary cropped image
                if image is not None:
                    image.close()

    finally:
        # release the rendered page after processing all figures
        if page_image is not None:
            page_image.close()

    return pictures


# combine docling and gemini results into common page records
@traceable(name="Document Normalization")
def normalize_document(
    resource: Resource,
    file_path: Path,
    extracted: list[dict],
    assessments: list[dict],
    vision_results: dict,
    store_visuals: bool = False,
) -> list[dict]:

    pages = []

    # associate every original page with its docling document
    page_documents = {
        page_no: bundle for bundle in extracted for page_no in bundle["document"].pages
    }

    for assessment in assessments:
        page_no = assessment["page_number"]
        bundle = page_documents.get(page_no)
        vision = vision_results.get(page_no)

        content = ""
        method = "docling" if bundle else "gemini"

        # collect page-specific docling content
        # skip markdown export when gemini has successfully replaced it
        full_page_completed = bool(
            vision and vision["type"] == "full_page" and vision["status"] == "completed"
        )

        if bundle and not full_page_completed:
            content = bundle["document"].export_to_markdown(page_no=page_no)

        page = create_normalized_page(
            resource=resource,
            page_number=page_no,
            content=content,
            extraction_method=method,
        )

        elements = page["elements"]

        # use gemini extraction for successful full-page processing
        if full_page_completed:
            data = vision["content"]

            page["extraction_method"] = "gemini"
            page["content"] = data["content"]

            elements["tables"] = [{"markdown": table} for table in data["tables"]]

            elements["formulas"] = [{"latex": formula} for formula in data["formulas"]]

            # extract and preserve academically relevant figures
            elements["pictures"] = normalize_page_figures(
                resource=resource,
                file_path=file_path,
                page_number=page_no,
                figures=data["figures"],
                store_visuals=store_visuals,
            )

        # handle content originally extracted by docling
        elif bundle:
            # collect tables belonging to the current page
            elements["tables"] = [
                table for table in bundle["tables"] if page_no in table["page_numbers"]
            ]

            # collect formulas belonging to the current page
            elements["formulas"] = [
                formula
                for formula in bundle["formulas"]
                if page_no in formula["page_numbers"]
            ]

            results = {}

            # associate gemini interpretations with docling pictures
            if vision and vision["type"] == "pictures":
                page["extraction_method"] = "hybrid"

                results = {item["picture_index"]: item for item in vision["pictures"]}

            for picture in bundle["pictures"]:
                if page_no not in picture["page_numbers"]:
                    continue

                index = picture["picture_index"]

                result = results.get(
                    index,
                    {
                        "status": "failed",
                        "error": "Visual interpretation unavailable",
                    },
                )

                # preserve original image location and caption
                visual = normalize_visual(
                    resource=resource,
                    page_number=page_no,
                    visual_id=f"{resource.id}_{page_no}_d{index}",
                    result=result,
                    source_locations=picture["source_locations"],
                    image=picture["image"],
                    store_visuals=store_visuals,
                    caption=picture.get("caption") or "",
                )

                if visual:
                    elements["pictures"].append(visual)

        # standardize formulas regardless of extraction method
        elements["formulas"] = normalize_formulas(
            elements["formulas"],
            page_no,
        )

        # make visual descriptions searchable with page content
        for visual in elements["pictures"]:
            if not visual["content"]:
                continue

            if visual["category"] == "preserve_visual":
                page["content"] += (
                    f"\n\n[Figure: {visual['visual_id']}]\n{visual['content']}"
                )

            elif visual["category"] == "text_only":
                page["content"] += f"\n\n{visual['content']}"

        # preserve unsuccessful or uncertain extraction status
        if (
            (vision and vision["status"] != "completed")
            or (not bundle and not full_page_completed)
            or any(visual["status"] != "completed" for visual in elements["pictures"])
        ):
            page["status"] = "partial" if page["content"].strip() else "failed"

        pages.append(page)

    return pages
