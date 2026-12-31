from io import BytesIO
from pathlib import Path
from zipfile import BadZipFile, ZipFile

import filetype
import pymupdf
from fastapi import HTTPException, UploadFile

from app.core.config import settings

ALLOWED_EXTENSIONS = {
    ".pdf",
    ".docx",
    ".pptx",
    ".txt",
}


# validate pdf structure and password protection
def validate_pdf(source: bytes | Path) -> None:

    try:
        document = (
            pymupdf.open(stream=source, filetype="pdf")
            if isinstance(source, bytes)
            else pymupdf.open(source)
        )

        with document as pdf:
            if not pdf.is_pdf:
                raise ValueError("Invalid PDF format")

            if pdf.needs_pass:
                raise ValueError("PDF is password protected")

            if pdf.page_count == 0:
                raise ValueError("PDF contains no pages")

    except (pymupdf.FileDataError, pymupdf.EmptyFileError) as exc:
        raise ValueError("Corrupted or invalid PDF") from exc


# validate the internal structure of office documents
def validate_office_document(
    content: bytes,
    extension: str,
) -> None:

    required_file = (
        "word/document.xml" if extension == ".docx" else "ppt/presentation.xml"
    )

    try:
        with ZipFile(BytesIO(content)) as archive:
            if required_file not in archive.namelist():
                raise ValueError("Invalid Office document structure")

            if any(item.flag_bits & 1 for item in archive.infolist()):
                raise ValueError("Office document is encrypted")

    except BadZipFile as exc:
        raise ValueError("Corrupted or password-protected Office document") from exc


# validate uploaded files before database and object storage operations
def validate_file(
    file: UploadFile,
) -> tuple[str, bytes, str, str]:

    filename = (file.filename or "").replace("\\", "/")
    filename = filename.rsplit("/", 1)[-1]

    if not filename or len(filename) > 255:
        raise HTTPException(
            status_code=400,
            detail="Invalid filename",
        )

    extension = Path(filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail="Unsupported file type",
        )

    max_size = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024

    content = file.file.read(max_size + 1)

    if not content:
        raise HTTPException(
            status_code=400,
            detail="File is empty",
        )

    if len(content) > max_size:
        raise HTTPException(
            status_code=413,
            detail="File exceeds maximum upload size",
        )

    # validate text files
    if extension == ".txt":
        try:
            content.decode("utf-8-sig")

            if b"\x00" in content:
                raise ValueError("Invalid text content")

        except (UnicodeDecodeError, ValueError) as exc:
            raise HTTPException(
                status_code=415,
                detail="Invalid text file",
            ) from exc

        content_type = "text/plain"

    # verify actual binary file type
    else:
        kind = filetype.guess(content)

        if kind is None or f".{kind.extension}" != extension:
            raise HTTPException(
                status_code=415,
                detail="File content does not match its extension",
            )

        content_type = kind.mime

    # validate actual document structure
    try:
        if extension == ".pdf":
            validate_pdf(content)

        elif extension in {".docx", ".pptx"}:
            validate_office_document(content, extension)

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        ) from exc

    return filename, content, extension, content_type
