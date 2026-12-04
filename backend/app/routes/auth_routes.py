from flask import Blueprint, request, jsonify, current_app

from app.services.auth_service import register_customer, login_customer
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from app.models import User
from app.extensions import db


auth_bp = Blueprint("auth", __name__, url_prefix="/api/v1/auth")


@auth_bp.route("/register", methods=["POST"])
def register():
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
        user = register_customer(data)

        return jsonify({
            "success": True,
            "message": "Your account has been created successfully.",
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "phone": user.phone,
                "customer_type": user.customer_type,
                "business_name": user.business_name,
                "preferred_language": user.preferred_language,
                "role": user.role
            }
        }), 201

    except ValueError as error:
        return jsonify({
            "success": False,
            "message": str(error)
        }), 400
        
    except Exception:
        db.session.rollback()
        current_app.logger.exception(
            "Unexpected error during customer registration"
        )
        return jsonify({
            "success": False,
            "message": "Registration failed because of a server error. Please try again later."
        }), 500


@auth_bp.route("/login", methods=["POST"])
def login():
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
        user = login_customer(
            identifier=data.get("identifier"),
            password=data.get("password")
        )
        access_token = create_access_token(identity=str(user.id))

        return jsonify({
            "success": True,
            "message": "Login successful.",
            "access_token": access_token,
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "phone": user.phone,
                "customer_type": user.customer_type,
                "business_name": user.business_name,
                "preferred_language": user.preferred_language,
                "role": user.role
            }
        }), 200

    except ValueError as error:
        return jsonify({
            "success": False,
            "message": str(error)
        }), 401
        
        
@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def current_user():
    user_id = get_jwt_identity()

    user = db.session.get(User, user_id)

    if not user or not user.is_active:
        return jsonify({
            "success": False,
            "message": "Account not found or inactive."
        }), 404

    return jsonify({
        "success": True,
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "phone": user.phone,
            "customer_type": user.customer_type,
            "business_name": user.business_name,
            "preferred_language": user.preferred_language,
            "role": user.role
        }
    }), 200