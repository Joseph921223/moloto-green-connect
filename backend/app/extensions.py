from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from flask_jwt_extended import JWTManager

# Database connection and migration tools
db = SQLAlchemy()
migrate = Migrate()

# Allow our React frontend to communicate with Flask
cors = CORS()
# Manage JWT authentication
jwt = JWTManager()