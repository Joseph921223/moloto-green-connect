
from datetime import date, datetime, timezone
from decimal import Decimal, InvalidOperation
import uuid

from app.extensions import db
from app.models import (
    User,
    ServiceRequest,
    ServiceType,
    ServiceArea,
    ServiceRequestMaterial,
    RecyclableMaterial,
    CleanupDetail,
    RequestStatusHistory,
    AuditLog
)


def generate_reference_number():
    """
    Generate a unique reference number for a service request.
    """
    year = datetime.now(timezone.utc).year
    unique_part = uuid.uuid4().hex[:8].upper()

    return f"MGC-{year}-{unique_part}"


def validate_customer(customer_id):
    """
    Check that the customer exists and has an active customer account.
    """
    customer = db.session.get(User, customer_id)

    if not customer:
        raise ValueError("Customer account not found.")

    if not customer.is_active:
        raise ValueError("Your account is inactive.")

    if customer.role != "customer":
        raise ValueError("Only customer accounts can submit service requests.")

    return customer


def validate_service_type(service_type_id):
    """
    Check that the requested service exists and is active.
    """
    service_type = db.session.get(ServiceType, service_type_id)

    if not service_type:
        raise ValueError("Selected service does not exist.")

    if not service_type.is_active:
        raise ValueError("This service is currently unavailable.")

    return service_type


def validate_service_area(service_area_id):
    """
    Check that the selected collection area exists and is active.
    """
    service_area = db.session.get(ServiceArea, service_area_id)

    if not service_area:
        raise ValueError("Selected service area does not exist.")

    if not service_area.is_active:
        raise ValueError("This collection area is currently unavailable.")

    return service_area


def validate_preferred_date(preferred_date):
    """
    Check that the preferred collection date is valid.
    """
    if preferred_date is None:
        return None

    if isinstance(preferred_date, str):
        try:
            preferred_date = date.fromisoformat(preferred_date)
        except ValueError:
            raise ValueError("Preferred date must use YYYY-MM-DD format.")

    if not isinstance(preferred_date, date) or isinstance(preferred_date, datetime):
        raise ValueError("Invalid preferred collection date.")

    today = datetime.now(timezone.utc).date()

    if preferred_date < today:
        raise ValueError("Preferred collection date cannot be in the past.")

    return preferred_date

def validate_address(address):
    """
    Check that the collection address is valid.
    """
    if not isinstance(address, str) or not address.strip():
        raise ValueError("Collection address is required.")

    address = address.strip()

    if len(address) > 5000:
        raise ValueError("Collection address is too long.")

    return address


def validate_description(description):
    """
    Validate additional information provided by the customer.
    """
    if description is None:
        return None

    if not isinstance(description, str):
        raise ValueError("Description must be text.")

    description = description.strip()

    if len(description) > 2000:
        raise ValueError("Description is too long.")

    return description or None


def validate_material_quantity(quantity, unit, notes):
    """
    Validate recyclable material quantity, unit and notes.
    """
    if quantity is None:
        raise ValueError("Estimated quantity is required.")

    try:
        quantity = Decimal(str(quantity))
    except (InvalidOperation, ValueError):
        raise ValueError("Quantity must be a valid number.")

    if not quantity.is_finite() or quantity <= 0:
        raise ValueError("Quantity must be greater than zero.")

    if quantity > Decimal("99999999.99"):
        raise ValueError("Quantity is too large.")

    if quantity.as_tuple().exponent < -2:
        raise ValueError(
            "Quantity can have a maximum of 2 decimal places."
        )

    if not isinstance(unit, str):
        raise ValueError("Please select a valid quantity unit.")

    unit = unit.strip().lower()

    if unit not in {"kg", "bags", "pieces"}:
        raise ValueError("Unit must be kg, bags or pieces.")

    if notes is not None:
        if not isinstance(notes, str):
            raise ValueError("Material notes must be text.")

        notes = notes.strip() or None

        if notes and len(notes) > 1000:
            raise ValueError("Material notes are too long.")

    return {
        "estimated_quantity": quantity,
        "unit": unit,
        "notes": notes
    }


def validate_recyclable_materials(materials):
    """
    Validate the recyclable materials selected by the customer.
    """
    if not isinstance(materials, list) or not materials:
        raise ValueError("Select at least one recyclable material.")

    validated_materials = []
    selected_ids = set()

    for item in materials:
        if not isinstance(item, dict):
            raise ValueError(
                "Invalid recyclable material information."
            )

        material_id = item.get("material_id")

        if isinstance(material_id, bool) or not isinstance(
            material_id, int
        ):
            raise ValueError("Invalid recyclable material ID.")

        if material_id in selected_ids:
            raise ValueError(
                "A recyclable material cannot be selected twice."
            )

        material = db.session.get(
            RecyclableMaterial, material_id
        )

        if not material:
            raise ValueError(
                "Selected recyclable material does not exist."
            )

        if not material.is_accepted or not material.is_active:
            raise ValueError(
                f"{material.name} is currently not accepted."
            )

        quantity_details = validate_material_quantity(
            quantity=item.get("estimated_quantity"),
            unit=item.get("unit"),
            notes=item.get("notes")
        )

        validated_materials.append({
            "material": material,
            **quantity_details
        })

        selected_ids.add(material_id)

    return validated_materials


def validate_cleanup_details(data):
    """
    Validate information for a community clean-up request.
    """
    if not isinstance(data, dict):
        raise ValueError(
            "Community clean-up details are required."
        )

    proposed_location = data.get("proposed_location")

    if not isinstance(proposed_location, str) or not proposed_location.strip():
        raise ValueError("Proposed clean-up location is required.")

    proposed_location = proposed_location.strip()

    if len(proposed_location) > 255:
        raise ValueError("Proposed location is too long.")

    participants = data.get("estimated_participants")

    if participants is not None:
        if isinstance(participants, bool) or not isinstance(
            participants, int
        ):
            raise ValueError(
                "Estimated participants must be a whole number."
            )

        if participants < 1 or participants > 10000:
            raise ValueError(
                "Estimated participants must be between 1 and 10000."
            )

    cleanup_description = data.get("cleanup_description")

    if (
        not isinstance(cleanup_description, str)
        or not cleanup_description.strip()
    ):
        raise ValueError("Clean-up description is required.")

    cleanup_description = cleanup_description.strip()

    if len(cleanup_description) > 5000:
        raise ValueError("Clean-up description is too long.")

    additional_requirements = data.get("additional_requirements")

    if additional_requirements is not None:
        if not isinstance(additional_requirements, str):
            raise ValueError(
                "Additional requirements must be text."
            )

        additional_requirements = (
            additional_requirements.strip() or None
        )

        if (
            additional_requirements
            and len(additional_requirements) > 2000
        ):
            raise ValueError(
                "Additional requirements are too long."
            )

    return {
        "proposed_location": proposed_location,
        "estimated_participants": participants,
        "cleanup_description": cleanup_description,
        "additional_requirements": additional_requirements
    }


def validate_customer_service(customer, service_type):
    """
    Ensure the customer's account type matches the requested service.
    """
    service_name = service_type.name.strip().lower()

    if service_name == "household waste collection":
        if customer.customer_type != "household":
            raise ValueError(
                "Only household customers can request household "
                "waste collection."
            )

    elif service_name == "business waste collection":
        if customer.customer_type != "business":
            raise ValueError(
                "Only business customers can request business "
                "waste collection."
            )

    return True


def create_service_request(customer_id, data):
    """
    Create a new service request for an authenticated customer.
    """
    print("DEBUG - FULL REQUEST DATA:", data, flush=True)
    if not isinstance(data, dict):
        raise ValueError(
            "Invalid service request information."
        )

    # Validate customer
    customer = validate_customer(customer_id)

    # Validate service type
    service_type_id = data.get("service_type_id")

    if isinstance(service_type_id, bool) or not isinstance(
        service_type_id, int
    ):
        raise ValueError("A valid service type is required.")

    service_type = validate_service_type(service_type_id)

    # Validate service area
    service_area_id = data.get("service_area_id")

    if isinstance(service_area_id, bool) or not isinstance(
        service_area_id, int
    ):
        raise ValueError("A valid service area is required.")

    service_area = validate_service_area(service_area_id)

    # Check customer eligibility
    validate_customer_service(customer, service_type)

    # Validate common request information
    address = validate_address(data.get("address"))
    description = validate_description(data.get("description"))

    preferred_date = validate_preferred_date(
        data.get("preferred_date")
    )

    # Prepare service-specific information
    service_name = service_type.name.strip().lower()

    materials_data = None
    cleanup_data = None

    if service_name == "recycling collection":
        print(
            "DEBUG - RECEIVED MATERIALS:",
            data.get("materials"),
            flush=True
        )

        materials_data = validate_recyclable_materials(
            data.get("materials")
        )

    elif service_name == "community clean-up":
        cleanup_data = validate_cleanup_details(
            data.get("cleanup_details")
        )
    # Generate request reference
    reference_number = generate_reference_number()

    # Create service request
    service_request = ServiceRequest(
        reference_number=reference_number,
        customer_id=customer.id,
        service_type_id=service_type.id,
        service_area_id=service_area.id,
        address=address,
        description=description,
        preferred_date=preferred_date,
        status="pending"
    )

    try:
        db.session.add(service_request)
        db.session.flush()

        # Save recyclable materials
        if materials_data:
            for item in materials_data:
                request_material = ServiceRequestMaterial(
                    request_id=service_request.id,
                    material_id=item["material"].id,
                    estimated_quantity=item["estimated_quantity"],
                    unit=item["unit"],
                    notes=item["notes"]
                )

                db.session.add(request_material)

        # Save community clean-up details
        if cleanup_data:
            cleanup_detail = CleanupDetail(
                request_id=service_request.id,
                proposed_location=cleanup_data["proposed_location"],
                estimated_participants=cleanup_data[
                    "estimated_participants"
                ],
                cleanup_description=cleanup_data[
                    "cleanup_description"
                ],
                additional_requirements=cleanup_data[
                    "additional_requirements"
                ]
            )

            db.session.add(cleanup_detail)

        # Record initial status
        status_history = RequestStatusHistory(
            request_id=service_request.id,
            previous_status=None,
            new_status="pending",
            changed_by=customer.id,
            note="Customer submitted a new service request."
        )

        db.session.add(status_history)

        # Record activity in audit log
        audit_log = AuditLog(
            user_id=customer.id,
            action="create_service_request",
            entity_type="service_request",
            entity_id=service_request.id,
            details={
                "reference_number": reference_number,
                "service_type": service_type.name,
                "service_area": service_area.name
            }
        )

        db.session.add(audit_log)

        # Save all records in one database transaction
        db.session.commit()

    except Exception:
        db.session.rollback()
        raise

    return service_request
