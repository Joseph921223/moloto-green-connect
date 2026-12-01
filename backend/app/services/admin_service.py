
from datetime import datetime, timezone

from app.extensions import db
from app.models import (
    User,
    ServiceRequest,
    RequestStatusHistory,
    AuditLog
)


# Allowed status changes
ALLOWED_TRANSITIONS = {
    "pending": {"approved", "rejected"},
    "approved": {"in_progress"},
    "in_progress": {"completed"},
    "rejected": set(),
    "completed": set()
}


def update_request_status(admin_id, reference_number, new_status, note=None):
    """
    Allow an authorised administrator to update a service request.
    Record the change in status history and audit logs.
    """

    admin = db.session.get(User, admin_id)

    if not admin or not admin.is_active or admin.role != "admin":
        raise ValueError("Administrator account not authorised.")

    reference_number = (reference_number or "").strip()
    new_status = (new_status or "").strip().lower()
    note = (note or "").strip() or None

    if not reference_number:
        raise ValueError("Request reference number is required.")

    if new_status not in ALLOWED_TRANSITIONS:
        raise ValueError("Invalid request status.")

    if note and len(note) > 1000:
        raise ValueError("Status note cannot exceed 1000 characters.")

    service_request = ServiceRequest.query.filter_by(
        reference_number=reference_number
    ).first()

    if not service_request:
        raise ValueError("Service request not found.")

    previous_status = service_request.status

    if new_status not in ALLOWED_TRANSITIONS.get(previous_status, set()):
        raise ValueError(
            f"Cannot change status from {previous_status} to {new_status}."
        )

    if new_status == "rejected" and not note:
        raise ValueError("A rejection reason is required.")

    try:
        service_request.status = new_status

        if previous_status == "pending":
            service_request.reviewed_by = admin.id
            service_request.reviewed_at = datetime.now(timezone.utc)

        if new_status == "rejected":
            service_request.rejection_reason = note

        # Record status history
        history = RequestStatusHistory(
            request_id=service_request.id,
            previous_status=previous_status,
            new_status=new_status,
            changed_by=admin.id,
            note=note
        )

        # Record administrator action
        audit = AuditLog(
            user_id=admin.id,
            action="service_request.status_updated",
            entity_type="service_request",
            entity_id=service_request.id,
            details={
                "reference_number": service_request.reference_number,
                "previous_status": previous_status,
                "new_status": new_status,
                "note": note
            }
        )

        db.session.add(history)
        db.session.add(audit)
        db.session.commit()

    except Exception:
        db.session.rollback()
        raise

    return service_request
