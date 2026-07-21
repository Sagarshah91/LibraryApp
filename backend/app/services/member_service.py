from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.member import Member
from app.schemas.member import MemberCreate, MemberUpdate


def get_members(db: Session, skip: int = 0, limit: int = 100) -> list[Member]:
    return db.query(Member).offset(skip).limit(limit).all()


def get_member(db: Session, member_id: int) -> Member:
    member = db.query(Member).filter(Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")
    return member


def create_member(db: Session, data: MemberCreate) -> Member:
    existing = db.query(Member).filter(Member.email == data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A member with this email already exists",
        )
    member = Member(**data.model_dump())
    db.add(member)
    db.commit()
    db.refresh(member)
    return member


def update_member(db: Session, member_id: int, data: MemberUpdate) -> Member:
    member = get_member(db, member_id)
    changes = data.model_dump(exclude_unset=True)

    if "email" in changes and changes["email"] != member.email:
        conflict = db.query(Member).filter(Member.email == changes["email"]).first()
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A member with this email already exists",
            )

    for field, value in changes.items():
        setattr(member, field, value)

    db.commit()
    db.refresh(member)
    return member


def delete_member(db: Session, member_id: int) -> None:
    from app.models.borrow_record import BorrowRecord
    member = get_member(db, member_id)
    active_borrows = (
        db.query(BorrowRecord)
        .filter(BorrowRecord.member_id == member_id, BorrowRecord.returned_at.is_(None))
        .count()
    )
    if active_borrows > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete member with active borrows",
        )
    db.delete(member)
    db.commit()
