from datetime import datetime, timezone
from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException, status
from app.models.borrow_record import BorrowRecord
from app.models.book import Book
from app.models.member import Member
from app.schemas.borrow import BorrowCreate


def _base_query(db: Session):
    return db.query(BorrowRecord).options(
        joinedload(BorrowRecord.book),
        joinedload(BorrowRecord.member),
    )


def borrow_book(db: Session, data: BorrowCreate) -> BorrowRecord:
    book = db.query(Book).filter(Book.id == data.book_id).first()
    if not book:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Book not found")
    if book.available_copies < 1:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No copies of this book are currently available",
        )

    member = db.query(Member).filter(Member.id == data.member_id).first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")

    record = BorrowRecord(book_id=data.book_id, member_id=data.member_id)
    book.available_copies -= 1
    db.add(record)
    db.commit()
    db.refresh(record)
    return db.query(BorrowRecord).options(
        joinedload(BorrowRecord.book), joinedload(BorrowRecord.member)
    ).filter(BorrowRecord.id == record.id).one()


def return_book(db: Session, borrow_id: int) -> BorrowRecord:
    record = db.query(BorrowRecord).filter(BorrowRecord.id == borrow_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Borrow record not found")
    if record.returned_at is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This book has already been returned",
        )

    record.returned_at = datetime.now(timezone.utc)
    book = db.query(Book).filter(Book.id == record.book_id).first()
    if book:
        book.available_copies += 1
    db.commit()
    db.refresh(record)
    return _base_query(db).filter(BorrowRecord.id == borrow_id).one()


def list_borrows(
    db: Session,
    member_id: int | None = None,
    book_id: int | None = None,
    active_only: bool = False,
    skip: int = 0,
    limit: int = 100,
) -> list[BorrowRecord]:
    q = _base_query(db)
    if member_id is not None:
        q = q.filter(BorrowRecord.member_id == member_id)
    if book_id is not None:
        q = q.filter(BorrowRecord.book_id == book_id)
    if active_only:
        q = q.filter(BorrowRecord.returned_at.is_(None))
    return q.order_by(BorrowRecord.borrowed_at.desc()).offset(skip).limit(limit).all()


def get_borrow(db: Session, borrow_id: int) -> BorrowRecord:
    record = _base_query(db).filter(BorrowRecord.id == borrow_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Borrow record not found")
    return record
