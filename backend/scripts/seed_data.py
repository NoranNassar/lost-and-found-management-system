
from datetime import date, timedelta

from sqlalchemy import select

from backend.database import SessionLocal
from backend.models.user import User
from backend.models.item import Item
from backend.core.security import hash_password


def seed_data():
    db = SessionLocal()

    try:
        # Create a development test user
        user = db.scalar(
            select(User).where(
                User.email == "test.student@example.com"
            )
        )

        if user is None:
            user = User(
                email="test.student@example.com",
                full_name="Test Student",
                hashed_password=hash_password("DemoStudent123!"),
                role="student",
                is_active=True,
            )

            db.add(user)
            db.flush()

        today = date.today()

        reports = [
            {
                "title": "Black Wallet",
                "report_type": "lost",
                "category": "Accessories",
                "description": "Lost a black leather wallet containing cards.",
                "color": "Black",
                "location": "Library",
                "event_date": today - timedelta(days=1),
            },
            {
                "title": "Leather Wallet",
                "report_type": "found",
                "category": "Accessories",
                "description": "Found a black leather wallet near the library entrance.",
                "color": "Black",
                "location": "Library",
                "event_date": today,
            },
            {
                "title": "Silver Laptop",
                "report_type": "lost",
                "category": "Electronics",
                "description": "Lost a silver laptop after a laboratory session.",
                "color": "Silver",
                "location": "Lab 2",
                "event_date": today - timedelta(days=3),
            },
            {
                "title": "Silver Laptop",
                "report_type": "found",
                "category": "Electronics",
                "description": "Found a silver laptop on a laboratory desk.",
                "color": "Silver",
                "location": "Lab 3",
                "event_date": today - timedelta(days=2),
            },
            {
                "title": "Blue Backpack",
                "report_type": "lost",
                "category": "Bags",
                "description": "Lost a blue backpack containing notebooks.",
                "color": "Blue",
                "location": "Cafeteria",
                "event_date": today - timedelta(days=4),
            },
            {
                "title": "Student Backpack",
                "report_type": "found",
                "category": "Bags",
                "description": "Found a blue backpack beside a cafeteria table.",
                "color": "Blue",
                "location": "Cafeteria",
                "event_date": today - timedelta(days=3),
            },
            {
                "title": "White Earbuds",
                "report_type": "lost",
                "category": "Electronics",
                "description": "Lost white wireless earbuds with a charging case.",
                "color": "White",
                "location": "Lecture Hall",
                "event_date": today - timedelta(days=2),
            },
            {
                "title": "Red Water Bottle",
                "report_type": "found",
                "category": "Personal Items",
                "description": "Found a red reusable water bottle.",
                "color": "Red",
                "location": "Sports Area",
                "event_date": today,
            },
        ]

        inserted = 0

        for report in reports:
            existing = db.scalar(
                select(Item).where(
                    Item.user_id == user.id,
                    Item.title == report["title"],
                    Item.report_type == report["report_type"],
                )
            )

            if existing is None:
                item = Item(
                    **report,
                    user_id=user.id,
                    status="active",
                )

                db.add(item)
                inserted += 1

        db.commit()

        print("Sample data created successfully.")
        print(f"New reports inserted: {inserted}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_data()
