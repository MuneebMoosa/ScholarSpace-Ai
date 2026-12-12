from sqlalchemy import select

from app.db.session import SessionLocal
from app.models import Branch, Scheme


def seed_academic():
    with SessionLocal() as db:
        # Seed schemes
        for year in [2019, 2024]:
            existing = db.scalar(select(Scheme).where(Scheme.year == year))

            if existing is None:
                db.add(Scheme(year=year))

        # Seed branches
        branches = [
            ("CSE", "Computer Science and Engineering"),
            ("ECE", "Electronics and Communication Engineering"),
            ("ME", "Mechanical Engineering"),
            ("CE", "Civil Engineering"),
            ("EEE", "Electrical and Electronics Engineering"),
        ]

        for code, name in branches:
            existing = db.scalar(select(Branch).where(Branch.code == code))

            if existing is None:
                db.add(Branch(code=code, name=name))

        db.commit()

    print("Academic data seeded successfully.")


if __name__ == "__main__":
    seed_academic()
