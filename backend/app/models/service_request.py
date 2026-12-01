
import uuid
from datetime import datetime, timezone

from app.extensions import db


class ServiceRequest(db.Model):
    __tablename__ = "service_requests"

    id = db.Column(
        db.String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    reference_number = db.Column(
        db.String(30),
        unique=True,
        nullable=False,
        index=True
    )

    customer_id = db.Column(
        db.String(36),
        db.ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    service_type_id = db.Column(
        db.Integer,
        db.ForeignKey("service_types.id"),
        nullable=False
    )

    service_area_id = db.Column(
        db.Integer,
        db.ForeignKey("service_areas.id"),
        nullable=False
    )

    schedule_id = db.Column(
        db.Integer,
        db.ForeignKey("collection_schedules.id"),
        nullable=True
    )

    address = db.Column(db.Text, nullable=False)

    description = db.Column(db.Text, nullable=True)

    preferred_date = db.Column(db.Date, nullable=True)

    status = db.Column(
        db.String(20),
        nullable=False,
        default="pending",
        index=True
    )

    reviewed_by = db.Column(
        db.String(36),
        db.ForeignKey("users.id"),
        nullable=True
    )

    reviewed_at = db.Column(
        db.DateTime(timezone=True),
        nullable=True
    )

    rejection_reason = db.Column(db.Text, nullable=True)

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc)
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )

    def __repr__(self):
        return f"<ServiceRequest {self.reference_number}>"
