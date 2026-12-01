
from app.extensions import db


class RecyclableMaterial(db.Model):
    __tablename__ = "recyclable_materials"

    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(
        db.String(100),
        unique=True,
        nullable=False
    )

    description = db.Column(db.Text, nullable=True)

    is_accepted = db.Column(
        db.Boolean,
        nullable=False,
        default=True
    )

    is_active = db.Column(
        db.Boolean,
        nullable=False,
        default=True
    )

    def __repr__(self):
        return f"<RecyclableMaterial {self.name}>"
