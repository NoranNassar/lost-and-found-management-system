
from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models.item import Item


router = APIRouter(
    prefix="/api/items",
    tags=["Reports"]
)


@router.get("/statistics")
def get_statistics(db: Session = Depends(get_db)):

    statement = select(
        func.count(Item.id).filter(
            Item.report_type == "lost"
        ).label("total_lost"),

        func.count(Item.id).filter(
            Item.report_type == "found"
        ).label("total_found"),

        func.count(Item.id).filter(
            Item.status == "resolved"
        ).label("total_resolved")
    )

    result = db.execute(statement).one()

    return {
        "total_lost": result.total_lost,
        "total_found": result.total_found,
        "total_resolved": result.total_resolved
    }
