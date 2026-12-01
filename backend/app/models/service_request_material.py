
from app.extensions import db


class ServiceRequestMaterial(db.Model):
    __tablename__ = "service_request_materials"

    id = db.Column(db.Integer, primary_key=True)

    request_id = db.Column(
        db.String(36),
        db.ForeignKey("service_requests.id"),
        nullable=False
    )

    material_id = db.Column(
        db.Integer,
        db.ForeignKey("recyclable_materials.id"),
        nullable=False
    )

    estimated_quantity = db.Column(
        db.Numeric(10, 2),
        nullable=True
    )

    unit = db.Column(
        db.String(20),
        nullable=True
    )

    notes = db.Column(db.Text, nullable=True)

    __table_args__ = (
        db.UniqueConstraint(
            "request_id",
            "material_id",
            name="uq_request_material"
        ),
    )

    def __repr__(self):
        return f"<ServiceRequestMaterial {self.request_id}>"
