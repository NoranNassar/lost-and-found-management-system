from datetime import date, timedelta, datetime

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.database import Base, get_db
from backend.models.user import User
from backend.models.item import Item
from backend.routers.items import router


SQLALCHEMY_DATABASE_URL = "sqlite://"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app = FastAPI()
app.include_router(router)
app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)


@pytest.fixture(autouse=True)
def setup_database():
    User.__table__.create(bind=engine)
    Item.__table__.create(bind=engine)

    db = TestingSessionLocal()

    today = date.today()

    items = [
        Item(
            user_id=1,
            title="Black Wallet",
            report_type="lost",
            category="Accessories",
            description="Lost black leather wallet",
            color="Black",
            location="Cairo",
            event_date=today - timedelta(days=2),
            status="active",
            created_at=datetime(2026, 1, 1, 10, 0),
            updated_at=datetime(2026, 1, 1, 10, 0),
        ),
        Item(
            user_id=1,
            title="Blue Backpack",
            report_type="found",
            category="Bags",
            description="Found a blue school backpack",
            color="Blue",
            location="Giza",
            event_date=today - timedelta(days=1),
            status="active",
            created_at=datetime(2026, 1, 2, 10, 0),
            updated_at=datetime(2026, 1, 2, 10, 0),
        ),
        Item(
            user_id=1,
            title="White Earbuds",
            report_type="lost",
            category="Electronics",
            description="White wireless earbuds",
            color="White",
            location="Cairo",
            event_date=today,
            status="active",
            created_at=datetime(2026, 1, 3, 10, 0),
            updated_at=datetime(2026, 1, 3, 10, 0),
        ),
        Item(
            user_id=1,
            title="Old Phone",
            report_type="lost",
            category="Electronics",
            description="Old black phone",
            color="Black",
            location="Alexandria",
            event_date=today,
            status="claimed",
            created_at=datetime(2026, 1, 4, 10, 0),
            updated_at=datetime(2026, 1, 4, 10, 0),
        ),
    ]

    db.add_all(items)
    db.commit()
    db.close()

    yield

    Item.__table__.drop(bind=engine)
    User.__table__.drop(bind=engine)


# Browse Testing

def test_browse_returns_active_items():
    response = client.get("/api/items/")
    assert response.status_code == 200
    assert len(response.json()) == 3


# Keyword Search Testing

def test_search_by_title():
    response = client.get("/api/items/?keyword=Wallet")
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["title"] == "Black Wallet"


def test_search_by_description():
    response = client.get("/api/items/?keyword=school")
    assert response.status_code == 200
    assert len(response.json()) == 1


# Filtering Testing

def test_filter_by_report_type():
    response = client.get("/api/items/?report_type=found")
    assert response.status_code == 200
    assert len(response.json()) == 1


def test_filter_by_category():
    response = client.get("/api/items/?category=Electronics")
    assert response.status_code == 200
    assert len(response.json()) == 1


def test_filter_by_location():
    response = client.get("/api/items/?location=Cairo")
    assert response.status_code == 200
    assert len(response.json()) == 2


def test_filter_by_color():
    response = client.get("/api/items/?color=Black")
    assert response.status_code == 200
    assert len(response.json()) == 1


def test_combined_filters():
    response = client.get(
        "/api/items/?report_type=lost&location=Cairo&color=Black"
    )
    assert response.status_code == 200
    assert len(response.json()) == 1


# Date Range Testing

def test_filter_by_date_range():
    today = date.today()
    date_from = today - timedelta(days=2)
    date_to = today - timedelta(days=1)

    response = client.get(
        f"/api/items/?date_from={date_from}&date_to={date_to}"
    )

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_invalid_date_range():
    today = date.today()
    date_from = today
    date_to = today - timedelta(days=1)

    response = client.get(
        f"/api/items/?date_from={date_from}&date_to={date_to}"
    )

    assert response.status_code == 400


# Sorting Testing

def test_sort_oldest():
    response = client.get("/api/items/?sort=oldest")
    assert response.status_code == 200
    assert response.json()[0]["title"] == "Black Wallet"


def test_sort_newest():
    response = client.get("/api/items/?sort=newest")
    assert response.status_code == 200
    assert response.json()[0]["title"] == "White Earbuds"


# Pagination Testing

def test_pagination():
    response = client.get("/api/items/?page=1&limit=2")
    assert response.status_code == 200
    assert len(response.json()) == 2


# Validation Testing

def test_invalid_report_type():
    response = client.get("/api/items/?report_type=other")
    assert response.status_code == 422


def test_invalid_limit():
    response = client.get("/api/items/?limit=0")
    assert response.status_code == 422


# Edge Cases Testing

def test_search_case_insensitive():
    response = client.get("/api/items/?keyword=WALLET")
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["title"] == "Black Wallet"


def test_search_no_results():
    response = client.get("/api/items/?keyword=nonexistent")
    assert response.status_code == 200
    assert response.json() == []


@pytest.mark.parametrize("keyword", ["%", "_"])
def test_search_special_characters(keyword):
    response = client.get(
        "/api/items/",
        params={"keyword": keyword}
    )

    assert response.status_code == 200
    assert response.json() == []


def test_combined_filters_and_sorting():
    response = client.get(
        "/api/items/?report_type=lost&location=Cairo&sort=oldest"
    )

    assert response.status_code == 200
    assert len(response.json()) == 2
    assert response.json()[0]["title"] == "Black Wallet"
    assert response.json()[1]["title"] == "White Earbuds"


def test_second_page():
    response = client.get(
        "/api/items/?page=2&limit=2&sort=oldest"
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["title"] == "White Earbuds"


# Cleanup

@pytest.fixture(scope="session", autouse=True)
def cleanup():
    yield
    app.dependency_overrides.clear()
    engine.dispose()