
from functools import wraps

from flask import jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models import User


def admin_required():
    """
    Protect routes so only active administrators can access them.
    """

    def decorator(function):

        @wraps(function)
        @jwt_required()
        def wrapper(*args, **kwargs):

            user_id = get_jwt_identity()
            user = db.session.get(User, user_id)

            if not user or not user.is_active:
                return jsonify({
                    "success": False,
                    "message": "Account not found or inactive."
                }), 403

            if user.role != "admin":
                return jsonify({
                    "success": False,
                    "message": "Administrator access required."
                }), 403

            return function(*args, **kwargs)

        return wrapper

    return decorator
