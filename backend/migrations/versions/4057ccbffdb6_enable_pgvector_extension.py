"""enable pgvector extension

Revision ID: 4057ccbffdb6
Revises: 5029d6a4058d
Create Date: 2026-12-24 16:46:31.837036

"""

from collections.abc import Sequence

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "4057ccbffdb6"
down_revision: str | Sequence[str] | None = "5029d6a4058d"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Enable pgvector extension."""
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")


def downgrade() -> None:
    """Retain the extension to preserve dependent database objects."""
