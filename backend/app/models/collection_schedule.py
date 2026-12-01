
from datetime import datetime, timezone

from app.extensions import db


class CollectionSchedule(db.Model):
    __tablename__ = "collection_schedules"

    id = db.Column(db.Integer, primary_key=True)

    service_area_id = db.Column(
        db.Integer,
        db.ForeignKey("service_areas.id"),
        nullable=False
    )

    service_type_id = db.Column(
        db.Integer,
        db.ForeignKey("service_types.id"),
        nullable=False
    )

    scheduled_date = db.Column(
        db.Date,
        nullable=False
    )

    start_time = db.Column(db.Time, nullable=True)

    end_time = db.Column(db.Time, nullable=True)

    notes = db.Column(db.Text, nullable=True)

    status = db.Column(
        db.String(20),
        nullable=False,
        default="planned"
    )

    created_by = db.Column(
        db.String(36),
        db.ForeignKey("users.id"),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc)
    )

    def __repr__(self):
        return f"<CollectionSchedule {self.scheduled_date}>"
