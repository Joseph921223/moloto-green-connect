
from sqlalchemy import or_, func

from app.extensions import db
from app.models import User


def register_customer(data):
    """
    Register a new household or business customer.
    """

    # 1. Get and clean the submitted information
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower() or None
    phone = (data.get("phone") or "").strip() or None
    password = data.get("password") or ""
    customer_type = (data.get("customer_type") or "").strip().lower()
    business_name = (data.get("business_name") or "").strip() or None
    preferred_language = (
        (data.get("preferred_language") or "English").strip()
    )

    # 2. Validate the required fields
    if not full_name:
        raise ValueError("Full name is required.")

    if not email and not phone:
        raise ValueError("Provide an email address or phone number.")

    if not password:
        raise ValueError("Password is required.")

    if customer_type not in User.VALID_CUSTOMER_TYPES:
        raise ValueError("Customer type must be household or business.")

    if customer_type == "business" and not business_name:
        raise ValueError("Business name is required for business accounts.")

    if customer_type == "household":
        business_name = None

    # 3. Validate password length
    if len(password) < 12:
        raise ValueError("Password must contain at least 12 characters.")

    # 4. Check whether the email or phone already exists
    conditions = []

    if email:
        conditions.append(func.lower(User.email) == email)

    if phone:
        conditions.append(User.phone == phone)

    existing_user = db.session.query(User).filter(
        or_(*conditions)
    ).first()

    if existing_user:
        raise ValueError("An account with those contact details already exists.")

    # 5. Create the customer account
    user = User(
        full_name=full_name,
        email=email,
        phone=phone,
        role="customer",
        customer_type=customer_type,
        business_name=business_name,
        preferred_language=preferred_language
    )

    # 6. Hash the password
    user.set_password(password)

    # 7. Save the account
    try:
        db.session.add(user)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise

    return user
def login_customer(identifier, password):
    """
    Authenticate a customer using email or phone number.
    """

    identifier = (identifier or "").strip()
    password = password or ""

    if not identifier:
        raise ValueError("Email address or phone number is required.")

    if not password:
        raise ValueError("Password is required.")

    # Find the customer using email or phone number
    user = User.query.filter(
        or_(
            func.lower(User.email) == identifier.lower(),
            User.phone == identifier
        )
    ).first()

    if not user or not user.is_active:
        raise ValueError("Invalid email/phone number or password.")

    # Verify the submitted password
    if not user.check_password(password):
        raise ValueError("Invalid email/phone number or password.")

    return user
