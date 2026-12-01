
from app.extensions import db


class CleanupDetail(db.Model):
    __tablename__ = "cleanup_details"

    id = db.Column(db.Integer, primary_key=True)

    request_id = db.Column(
        db.String(36),
        db.ForeignKey("service_requests.id"),
        unique=True,
        nullable=False
    )

    proposed_location = db.Column(
        db.String(255),
        nullable=False
    )

    estimated_participants = db.Column(
        db.Integer,
        nullable=True
    )

    cleanup_description = db.Column(
        db.Text,
        nullable=False
    )

    additional_requirements = db.Column(
        db.Text,
        nullable=True
    )

    def __repr__(self):
        return f"<CleanupDetail {self.request_id}>"
