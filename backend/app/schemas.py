"""Pydantic schemas for request/response validation."""
from __future__ import annotations
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ── Auth ──
class RegisterRequest(BaseModel):
    phone: str = Field(..., min_length=11, max_length=20)
    username: str = Field(..., min_length=1, max_length=50)
    password: str = Field(..., min_length=6, max_length=50)

class LoginRequest(BaseModel):
    phone: str = Field(..., min_length=11, max_length=20)
    password: str = Field(..., min_length=6, max_length=50)

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserResponse(BaseModel):
    id: int
    phone: str
    username: str
    role: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── Pet ──
class PetCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    species: str = Field(..., min_length=1, max_length=20)
    breed: Optional[str] = ""
    age: Optional[float] = 0
    notes: Optional[str] = ""

class PetUpdate(BaseModel):
    name: Optional[str] = None
    species: Optional[str] = None
    breed: Optional[str] = None
    age: Optional[float] = None
    notes: Optional[str] = None

class PetResponse(BaseModel):
    id: int
    user_id: int
    name: str
    species: str
    breed: Optional[str]
    age: Optional[float]
    notes: Optional[str]
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── Service ──
class ServiceCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    icon: Optional[str] = ""
    description: Optional[str] = ""
    price: float = Field(..., gt=0)
    pet_category: Optional[str] = "all"
    is_active: Optional[int] = 1

class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    icon: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    pet_category: Optional[str] = None
    is_active: Optional[int] = None

class ServiceResponse(BaseModel):
    id: int
    name: str
    icon: Optional[str]
    description: Optional[str]
    price: float
    pet_category: Optional[str]
    is_active: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── Booking ──
class BookingCreate(BaseModel):
    pet_id: int
    service_id: int
    booking_date: str = Field(..., min_length=1, max_length=20)
    notes: Optional[str] = ""

class BookingStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(pending|confirmed|completed|cancelled)$")

class BookingResponse(BaseModel):
    id: int
    user_id: int
    pet_id: int
    service_id: int
    booking_date: str
    status: str
    notes: Optional[str]
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class BookingDetail(BaseModel):
    id: int
    user_id: int
    user_name: Optional[str] = None
    pet_id: int
    pet_name: Optional[str] = None
    service_id: int
    service_name: Optional[str] = None
    booking_date: str
    status: str
    notes: Optional[str]
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
