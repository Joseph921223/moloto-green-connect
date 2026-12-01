
from getpass import getpass

from app import create_app
from app.extensions import db
from app.models import User


app = create_app()

with app.app_context():
    email = "josephmokoka@gmail.com"

    existing_user = User.query.filter_by(email=email).first()

    if existing_user:
        print("An account with this email already exists.")
        print("No changes have been made.")
    else:
        full_name = input("Enter administrator full name: ").strip()
        password = getpass("Enter administrator password: ")
        confirm_password = getpass("Confirm administrator password: ")

        if not full_name:
            print("Full name is required.")

        elif len(password) < 12:
            print("Password must contain at least 12 characters.")

        elif password != confirm_password:
            print("Passwords do not match.")

        else:
            admin = User(
                full_name=full_name,
                email=email,
                phone=None,
                role="admin",
                customer_type=None,
                business_name=None,
                preferred_language="English",
                is_active=True
            )

            admin.set_password(password)

            db.session.add(admin)
            db.session.commit()

            print("Administrator account created successfully.")
            print("Email:", email)
            print("Role:", admin.role)
