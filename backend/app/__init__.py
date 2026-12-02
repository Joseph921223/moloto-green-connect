
from flask import Flask, jsonify

from .config import Config
from .extensions import db, migrate, cors, jwt
from .models import User, ServiceArea, ServiceType
from .routes.auth_routes import auth_bp
from .routes.service_request_routes import service_request_bp
from .routes.admin_routes import admin_bp


def create_app():
    app = Flask(__name__)

    # Load application settings
    app.config.from_object(Config)

    # Initialise extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    # Allow local and deployed React frontends
    cors.init_app(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    "http://localhost:5173",
                    "https://stupendous-chebakia-adfe68.netlify.app"
                ]
            }
        }
    )

    # Register API routes
    app.register_blueprint(auth_bp)
    app.register_blueprint(service_request_bp)
    app.register_blueprint(admin_bp)

    # Test endpoint
    @app.get("/api/v1/health")
    def health():
        return jsonify({
            "status": "ok",
            "message": "Moloto Green Connect API is running"
        }), 200

    return app
