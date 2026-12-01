
from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt_identity
from sqlalchemy import select

from app.admin_auth import admin_required
from app.extensions import db
from app.models import (
    ServiceRequest,
    ServiceType,
    ServiceArea,
    User,
    CleanupDetail
)
from app.services.admin_service import update_request_status


admin_bp = Blueprint(
    "admin",
    __name__,
    url_prefix="/api/v1/admin"
)


@admin_bp.route("/service-requests", methods=["GET"])
@admin_required()
def get_all_service_requests():
    """
    Allow administrators to view all customer service requests.
    Supports filtering by status, service type and service area.
    """

    query = select(ServiceRequest)

    status = request.args.get("status")
    service_type_id = request.args.get("service_type_id")
    service_area_id = request.args.get("service_area_id")

    if status:
        query = query.where(ServiceRequest.status == status.strip().lower())

    if service_type_id:
        query = query.where(
        ServiceRequest.service_type_id == service_type_id
        )

    if service_area_id:
        query = query.where(
        ServiceRequest.service_area_id == service_area_id
        )

    requests_list = db.session.execute(
        query.order_by(ServiceRequest.created_at.desc())
    ).scalars().all()

    results = []

    for service_request in requests_list:
        customer = db.session.get(User, service_request.customer_id)
        service_type = db.session.get(
        ServiceType, service_request.service_type_id
        )
        service_area = db.session.get(
        ServiceArea, service_request.service_area_id
        )
        cleanup_detail = db.session.execute(
            select(CleanupDetail).where(
                CleanupDetail.request_id == service_request.id
            )
        ).scalar_one_or_none()

        results.append({
        "id": service_request.id,
        "reference_number": service_request.reference_number,
        "customer": {
        "id": customer.id,
        "full_name": customer.full_name,
                "email": customer.email,
                "phone": customer.phone
            } if customer else None,
            "service_type": service_type.name if service_type else None,
            "service_area": service_area.name if service_area else None,
            "address": service_request.address,
            "description": service_request.description,

            # Community Clean-up information
            "cleanup_details": {
                "proposed_location": cleanup_detail.proposed_location,
                "estimated_participants": cleanup_detail.estimated_participants,
                "cleanup_description": cleanup_detail.cleanup_description,
                "additional_requirements": cleanup_detail.additional_requirements
            } if cleanup_detail else None,

            "preferred_date": (
                service_request.preferred_date.isoformat()
                if service_request.preferred_date else None
            ),
            "status": service_request.status,
            "created_at": service_request.created_at.isoformat()
        })

    return jsonify({
        "success": True,
        "count": len(results),
        "requests": results
    }), 200


@admin_bp.route(
    "/service-requests/<string:reference_number>/status",
    methods=["PATCH"]
)
@admin_required()
def change_service_request_status(reference_number):
    """
    Allow administrators to update a request's status.
    """

    if not request.is_json:
        return jsonify({
            "success": False,
            "message": "Request must contain JSON data."
        }), 400

    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Invalid request data."
        }), 400

    try:
        admin_id = get_jwt_identity()

        service_request = update_request_status(
            admin_id=admin_id,
            reference_number=reference_number,
            new_status=data.get("status"),
            note=data.get("note")
        )

        return jsonify({
            "success": True,
            "message": "Service request status updated successfully.",
            "request": {
                "reference_number": service_request.reference_number,
                "status": service_request.status,
                "reviewed_at": (
                    service_request.reviewed_at.isoformat()
                    if service_request.reviewed_at else None
                ),
                "rejection_reason": service_request.rejection_reason
            }
        }), 200

    except ValueError as error:
        return jsonify({
            "success": False,
            "message": str(error)
        }), 400
