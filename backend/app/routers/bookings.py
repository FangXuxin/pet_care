"""Booking management router."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from ..database import get_db
from ..models import User, Pet, Service, Booking
from ..schemas import BookingCreate, BookingStatusUpdate, BookingResponse, BookingDetail
from ..dependencies import get_current_user, get_admin_user

router = APIRouter(tags=["bookings"])


@router.get("/api/bookings", response_model=list[BookingDetail])
def list_my_bookings(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    bookings = (
        db.query(Booking)
        .options(joinedload(Booking.pet), joinedload(Booking.service), joinedload(Booking.user))
        .filter(Booking.user_id == current_user.id)
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [
        BookingDetail(
            id=b.id, user_id=b.user_id, user_name=b.user.username,
            pet_id=b.pet_id, pet_name=b.pet.name,
            service_id=b.service_id, service_name=b.service.name,
            booking_date=b.booking_date, status=b.status,
            notes=b.notes, created_at=b.created_at, updated_at=b.updated_at,
        )
        for b in bookings
    ]


@router.post("/api/bookings", response_model=BookingResponse, status_code=201)
def create_booking(data: BookingCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pet = db.query(Pet).filter(Pet.id == data.pet_id, Pet.user_id == current_user.id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    service = db.query(Service).filter(Service.id == data.service_id, Service.is_active == 1).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    booking = Booking(user_id=current_user.id, **data.model_dump())
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


@router.get("/api/bookings/{booking_id}", response_model=BookingDetail)
def get_booking(booking_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    b = (
        db.query(Booking)
        .options(joinedload(Booking.pet), joinedload(Booking.service), joinedload(Booking.user))
        .filter(Booking.id == booking_id, Booking.user_id == current_user.id)
        .first()
    )
    if not b:
        raise HTTPException(status_code=404, detail="Booking not found")
    return BookingDetail(
        id=b.id, user_id=b.user_id, user_name=b.user.username,
        pet_id=b.pet_id, pet_name=b.pet.name,
        service_id=b.service_id, service_name=b.service.name,
        booking_date=b.booking_date, status=b.status,
        notes=b.notes, created_at=b.created_at, updated_at=b.updated_at,
    )


@router.delete("/api/bookings/{booking_id}", status_code=204)
def cancel_booking(booking_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    booking = db.query(Booking).filter(Booking.id == booking_id, Booking.user_id == current_user.id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.status == "cancelled":
        raise HTTPException(status_code=400, detail="Booking already cancelled")
    booking.status = "cancelled"
    db.commit()


@router.patch("/api/bookings/{booking_id}/status", response_model=BookingResponse)
def update_booking_status(booking_id: int, data: BookingStatusUpdate, admin: User = Depends(get_admin_user), db: Session = Depends(get_db)):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    booking.status = data.status
    db.commit()
    db.refresh(booking)
    return booking


@router.get("/api/admin/bookings", response_model=list[BookingDetail])
def list_all_bookings(admin: User = Depends(get_admin_user), db: Session = Depends(get_db)):
    bookings = (
        db.query(Booking)
        .options(joinedload(Booking.pet), joinedload(Booking.service), joinedload(Booking.user))
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [
        BookingDetail(
            id=b.id, user_id=b.user_id, user_name=b.user.username,
            pet_id=b.pet_id, pet_name=b.pet.name,
            service_id=b.service_id, service_name=b.service.name,
            booking_date=b.booking_date, status=b.status,
            notes=b.notes, created_at=b.created_at, updated_at=b.updated_at,
        )
        for b in bookings
    ]
