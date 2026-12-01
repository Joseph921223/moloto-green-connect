
import uuid
from datetime import datetime, timezone

from app.extensions import db


class RequestStatusHistory(db.Model):
    __tablename__ = "request_status_history"

    id = db.Column(
        db.String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    request_id = db.Column(
        db.String(36),
        db.ForeignKey("service_requests.id"),
        nullable=False,
        index=True
    )

    previous_status = db.Column(
        db.String(20),
        nullable=True
    )

    new_status = db.Column(
        db.String(20),
        nullable=False
    )

    changed_by = db.Column(
        db.String(36),
        db.ForeignKey("users.id"),
        nullable=True
    )

    note = db.Column(db.Text, nullable=True)

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc)
    )

    def __repr__(self):
        return f"<RequestStatusHistory {self.new_status}>"
