from fastapi import APIRouter, Depends, status
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models.item import Item
from backend.models.user import User
from backend.schemas.item import ItemCreate, ItemResponse
from backend.core.deps import get_current_user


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

@router.post(
    "/",
    response_model=ItemResponse,
    status_code=status.HTTP_201_CREATED
)
def create_item(
    item: ItemCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_item = Item(
        **item.model_dump(),
        user_id=user.id,
        status="active"
    )

    try:
        db.add(new_item)
        db.commit()
        db.refresh(new_item)

    except Exception:
        db.rollback()
        raise

    return new_item

@router.get(
    "/my-reports",
    response_model=list[ItemResponse]
)
def get_my_reports(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    statement = (
        select(Item)
        .where(Item.user_id == user.id)
        .order_by(
            Item.created_at.desc(),
            Item.id.desc()
        )
    )

    reports = db.scalars(statement).all()

    return reports
