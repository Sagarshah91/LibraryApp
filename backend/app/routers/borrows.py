from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.schemas.borrow import BorrowCreate, BorrowResponse
from app.services import borrow_service

router = APIRouter(prefix="/borrows", tags=["Borrows"])


@router.get("", response_model=list[BorrowResponse])
def list_borrows(
    member_id: Optional[int] = None,
    book_id: Optional[int] = None,
    active_only: bool = False,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    return borrow_service.list_borrows(
        db, member_id=member_id, book_id=book_id, active_only=active_only, skip=skip, limit=limit
    )


@router.post("", response_model=BorrowResponse, status_code=status.HTTP_201_CREATED)
def borrow_book(data: BorrowCreate, db: Session = Depends(get_db)):
    return borrow_service.borrow_book(db, data)


@router.get("/{borrow_id}", response_model=BorrowResponse)
def get_borrow(borrow_id: int, db: Session = Depends(get_db)):
    return borrow_service.get_borrow(db, borrow_id)


@router.post("/{borrow_id}/return", response_model=BorrowResponse)
def return_book(borrow_id: int, db: Session = Depends(get_db)):
    return borrow_service.return_book(db, borrow_id)
