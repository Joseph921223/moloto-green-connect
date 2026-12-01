
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.services.service_request_service import create_service_request
from app.models import ServiceRequest, ServiceType, ServiceArea
from app.extensions import db


service_request_bp = Blueprint(
    "service_requests",
    __name__,
    url_prefix="/api/v1/service-requests"
)


@service_request_bp.route("", methods=["POST"])
@jwt_required()
def submit_service_request():
    """
    Submit a new service request for the authenticated customer.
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
        customer_id = get_jwt_identity()

        service_request = create_service_request(
            customer_id=customer_id,
            data=data
        )

        return jsonify({
            "success": True,
            "message": "Your service request has been submitted successfully.",
            "request": {
                "id": service_request.id,
                "reference_number": service_request.reference_number,
                "service_type_id": service_request.service_type_id,
                "service_area_id": service_request.service_area_id,
                "address": service_request.address,
                "description": service_request.description,
                "preferred_date": (
                    service_request.preferred_date.isoformat()
                    if service_request.preferred_date else None
                ),
                "status": service_request.status,
                "created_at": service_request.created_at.isoformat()
            }
        }), 201

    except ValueError as error:
        return jsonify({
            "success": False,
            "message": str(error)
        }), 400


@service_request_bp.route("", methods=["GET"])
@jwt_required()
def get_my_service_requests():
    """
    Retrieve service requests belonging to the authenticated customer.
    """
    customer_id = get_jwt_identity()

    requests_list = (
        ServiceRequest.query
        .filter_by(customer_id=customer_id)
        .order_by(ServiceRequest.created_at.desc())
        .all()
    )

    results = []

    for service_request in requests_list:
        service_type = db.session.get(
            ServiceType,
            service_request.service_type_id
        )

        service_area = db.session.get(
            ServiceArea,
            service_request.service_area_id
        )

        results.append({
            "id": service_request.id,
            "reference_number": service_request.reference_number,
            "service_type": service_type.name if service_type else None,
            "service_area": service_area.name if service_area else None,
            "address": service_request.address,
            "description": service_request.description,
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
