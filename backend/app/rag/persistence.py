from langsmith import traceable
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.resource_ingestion import ResourceIngestion
from app.models.resource_page import ResourcePage


# create an ingestion record if one does not exist
@traceable(name="Get or Create Ingestion")
def get_or_create_ingestion(
    db: Session,
    resource_id: int,
    pipeline_version: str = "v1",
) -> ResourceIngestion:

    ingestion = db.scalar(
        select(ResourceIngestion).where(ResourceIngestion.resource_id == resource_id)
    )

    if ingestion is None:
        ingestion = ResourceIngestion(
            resource_id=resource_id,
            pipeline_version=pipeline_version,
        )

        db.add(ingestion)
        db.flush()

    return ingestion


# insert or update normalized document pages
@traceable(name="Save Resource Pages")
def save_resource_pages(
    db: Session,
    ingestion: ResourceIngestion,
    pages: list[dict],
) -> int:

    # validate page numbers
    if not pages or sorted(page["page_number"] for page in pages) != list(
        range(1, len(pages) + 1)
    ):
        raise ValueError("Invalid or missing page numbers")

    # retrieve previously stored pages
    existing_pages = {
        page.page_number: page
        for page in db.scalars(
            select(ResourcePage).where(ResourcePage.ingestion_id == ingestion.id)
        )
    }

    for page in pages:
        if page["source_location"]["resource_id"] != ingestion.resource_id:
            raise ValueError("Resource mismatch")

        page_number = page["page_number"]

        # reuse existing records to avoid duplicates
        record = existing_pages.get(page_number)

        if record is None:
            record = ResourcePage(
                ingestion_id=ingestion.id,
                page_number=page_number,
            )
            db.add(record)

        record.content = page["content"]

        record.elements = {
            **page["elements"],
            "extraction": {
                "method": page["extraction_method"],
                "status": page["status"],
            },
        }

        record.source_location = page["source_location"]

    # remove obsolete pages after successful reprocessing
    if all(page["status"] == "completed" for page in pages):
        for number, record in existing_pages.items():
            if number > len(pages):
                db.delete(record)

    db.flush()

    return len(pages)
