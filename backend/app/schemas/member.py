from pydantic import BaseModel, EmailStr, Field
from datetime import date, datetime
from typing import Optional


class MemberBase(BaseModel):
    name: str = Field(..., max_length=255, examples=["Jane Doe"])
    email: EmailStr = Field(..., examples=["jane.doe@example.com"])
    phone: Optional[str] = Field(None, max_length=30, examples=["+1-555-0100"])
    address: Optional[str] = Field(None, max_length=500, examples=["123 Main St, Springfield"])
    membership_date: Optional[date] = Field(None, examples=["2024-01-15"])


class MemberCreate(MemberBase):
    pass


class MemberUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, max_length=30)
    address: Optional[str] = Field(None, max_length=500)
    membership_date: Optional[date] = None


class MemberResponse(MemberBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
