from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from app.schemas.book import BookResponse
from app.schemas.member import MemberResponse


class BorrowCreate(BaseModel):
    book_id: int = Field(..., examples=[1])
    member_id: int = Field(..., examples=[1])


class BorrowResponse(BaseModel):
    id: int
    book_id: int
    member_id: int
    borrowed_at: datetime
    returned_at: Optional[datetime]
    created_at: datetime
    book: Optional[BookResponse] = None
    member: Optional[MemberResponse] = None

    model_config = {"from_attributes": True}
