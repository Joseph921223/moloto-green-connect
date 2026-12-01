
from app import create_app
from app.extensions import db
from app.models import ServiceArea, ServiceType, RecyclableMaterial


# 1. Service areas
SERVICE_AREAS = [
    "Moloto South",
    "Moloto North",
    "Marikana",
    "Mampuru Park",
    "Moloto City Phase 1",
    "Moloto City Phase 2",
    "Nkandla",
]


# 2. Services offered
SERVICE_TYPES = [
    {
        "name": "Household Waste Collection",
        "description": "Waste collection requests from households."
    },
    {
        "name": "Business Waste Collection",
        "description": "Waste collection requests from local businesses."
    },
    {
        "name": "Recycling Collection",
        "description": "Collection of accepted recyclable materials."
    },
    {
        "name": "Community Clean-up",
        "description": "Requests to organise community clean-up activities."
    },
]


# 3. Accepted recyclable materials
RECYCLABLE_MATERIALS = [
    {
        "name": "Plastic Bottles",
        "description": "Plastic bottles accepted for recycling collection."
    },
    {
        "name": "Cardboard",
        "description": "Cardboard materials accepted for recycling collection."
    },
    {
        "name": "Aluminium Cans/Tins",
        "description": "Aluminium cans and tins accepted for recycling collection."
    },
]


# 4. Insert service areas
def seed_service_areas():
    for area_name in SERVICE_AREAS:
        existing_area = ServiceArea.query.filter_by(
            name=area_name
        ).first()

        if existing_area is None:
            db.session.add(ServiceArea(name=area_name))
            print(f"Added area: {area_name}")
        else:
            print(f"Area already exists: {area_name}")


# 5. Insert service types
def seed_service_types():
    for service in SERVICE_TYPES:
        existing_service = ServiceType.query.filter_by(
            name=service["name"]
        ).first()

        if existing_service is None:
            db.session.add(
                ServiceType(
                    name=service["name"],
                    description=service["description"]
                )
            )
            print(f"Added service: {service['name']}")
        else:
            print(f"Service already exists: {service['name']}")


# 6. Insert recyclable materials
def seed_recyclable_materials():
    for material in RECYCLABLE_MATERIALS:
        existing_material = RecyclableMaterial.query.filter_by(
            name=material["name"]
        ).first()

        if existing_material is None:
            db.session.add(
                RecyclableMaterial(
                    name=material["name"],
                    description=material["description"]
                )
            )
            print(f"Added material: {material['name']}")
        else:
            print(f"Material already exists: {material['name']}")


# 7. Run all seed functions
def seed_all():
    app = create_app()

    with app.app_context():
        try:
            seed_service_areas()
            seed_service_types()
            seed_recyclable_materials()

            db.session.commit()

            print("\nAll seed data inserted successfully!")

        except Exception:
            db.session.rollback()
            raise


if __name__ == "__main__":
    seed_all()
