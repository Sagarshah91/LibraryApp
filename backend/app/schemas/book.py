from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class BookBase(BaseModel):
    title: str = Field(..., max_length=255, examples=["The Great Gatsby"])
    author: str = Field(..., max_length=255, examples=["F. Scott Fitzgerald"])
    isbn: Optional[str] = Field(None, max_length=20, examples=["978-0743273565"])
    genre: Optional[str] = Field(None, max_length=100, examples=["Fiction"])
    published_year: Optional[int] = Field(None, ge=1000, le=2100, examples=[1925])
    total_copies: int = Field(1, ge=1, examples=[3])


class BookCreate(BookBase):
    pass


class BookUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=255)
    author: Optional[str] = Field(None, max_length=255)
    isbn: Optional[str] = Field(None, max_length=20)
    genre: Optional[str] = Field(None, max_length=100)
    published_year: Optional[int] = Field(None, ge=1000, le=2100)
    total_copies: Optional[int] = Field(None, ge=1)


class BookResponse(BookBase):
    id: int
    available_copies: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
