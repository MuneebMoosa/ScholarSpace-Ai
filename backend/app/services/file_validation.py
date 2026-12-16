from pathlib import Path

import filetype
from fastapi import HTTPException, UploadFile

from app.core.config import settings

ALLOWED_EXTENSIONS = {
    ".pdf",
    ".doc",
    ".docx",
    ".ppt",
    ".pptx",
    ".xls",
    ".xlsx",
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".txt",
    ".csv",
}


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

    if extension in {".txt", ".csv"}:
        try:
            content.decode("utf-8-sig")

            if b"\x00" in content:
                raise ValueError("Invalid text content")

        except (UnicodeDecodeError, ValueError) as exc:
            raise HTTPException(
                status_code=415,
                detail="Invalid text file",
            ) from exc

        content_type = (
            "text/csv" if extension == ".csv" else "text/plain"
        )

    else:
        kind = filetype.guess(content)

        expected_extension = (
            ".jpg" if extension == ".jpeg" else extension
        )

        if kind is None or f".{kind.extension}" != expected_extension:
            raise HTTPException(
                status_code=415,
                detail="File content does not match its extension",
            )

        content_type = kind.mime

    return filename, content, extension, content_type