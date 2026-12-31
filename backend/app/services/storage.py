from urllib.parse import quote
from uuid import uuid4

from app.core.config import settings
from app.core.storage import s3_client


def generate_storage_key(
    subject_id: int,
    extension: str,
) -> str:
    return f"resources/{subject_id}/{uuid4().hex}{extension}"


def upload_file(
    storage_key: str,
    content: bytes,
    content_type: str,
) -> None:
    s3_client.put_object(
        Bucket=settings.STORAGE_BUCKET,
        Key=storage_key,
        Body=content,
        ContentType=content_type,
    )


def delete_file(storage_key: str) -> None:
    s3_client.delete_object(
        Bucket=settings.STORAGE_BUCKET,
        Key=storage_key,
    )


def generate_file_url(
    storage_key: str,
    expires_in: int = 300,
    *,
    file_name: str | None = None,
    download: bool = False,
) -> str:

    params = {
        "Bucket": settings.STORAGE_BUCKET,
        "Key": storage_key,
        "ResponseCacheControl": "private, no-store",
    }

    if file_name is not None:
        disposition = "attachment" if download else "inline"

        encoded_name = quote(file_name, safe="")

        params["ResponseContentDisposition"] = (
            f"{disposition}; filename*=UTF-8''{encoded_name}"
        )

    return s3_client.generate_presigned_url(
        "get_object",
        Params=params,
        ExpiresIn=expires_in,
    )


def get_file(storage_key: str) -> bytes:
    response = s3_client.get_object(
        Bucket=settings.STORAGE_BUCKET,
        Key=storage_key,
    )

    with response["Body"] as body:
        return body.read()


def download_file(storage_key: str, destination: str) -> None:
    s3_client.download_file(
        settings.STORAGE_BUCKET,
        storage_key,
        destination,
    )
