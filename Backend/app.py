from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import uuid

from db import get_db_connection


app = Flask(__name__)
CORS(app)


# ============================================================
# HEALTH CHECK
# ============================================================

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "message": "AgriDirect backend is running"
    }), 200


# ============================================================
# DATABASE TEST
# ============================================================

@app.route("/api/db-test", methods=["GET"])
def db_test():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("SELECT DATABASE();")
        database = cursor.fetchone()[0]

        return jsonify({
            "message": "MySQL connected successfully",
            "database": database
        }), 200

    except Exception as error:
        return jsonify({
            "message": "Database connection failed",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# SIGNUP
# ============================================================

@app.route("/api/signup", methods=["POST"])
def signup():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        full_name = data.get("full_name")
        business_name = data.get("business_name")
        email = data.get("email")
        phone = data.get("phone")
        password = data.get("password")

        gst_number = data.get("gst_number")
        city = data.get("city")
        state = data.get("state")
        pincode = data.get("pincode")
        delivery_address = data.get("delivery_address")

        if not full_name or not email or not phone or not password:
            return jsonify({
                "message": "Full name, email, phone and password are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT user_id
            FROM users
            WHERE email = %s OR phone = %s
            """,
            (email, phone)
        )

        existing_user = cursor.fetchone()

        if existing_user:
            return jsonify({
                "message": "Email or phone number is already registered"
            }), 409

        password_hash = generate_password_hash(password)

        cursor.execute(
            """
            INSERT INTO users (
                full_name,
                business_name,
                email,
                phone,
                password_hash,
                gst_number,
                city,
                state,
                pincode,
                delivery_address,
                is_farmer_registered
            )
            VALUES (
                %s, %s, %s, %s, %s,
                %s, %s, %s, %s, %s,
                FALSE
            )
            """,
            (
                full_name,
                business_name,
                email,
                phone,
                password_hash,
                gst_number,
                city,
                state,
                pincode,
                delivery_address
            )
        )

        connection.commit()

        return jsonify({
            "message": "Account created successfully",
            "user_id": cursor.lastrowid
        }), 201

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({
            "message": "Failed to create account",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# LOGIN
# ============================================================

@app.route("/api/login", methods=["POST"])
def login():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        email_or_phone = data.get("email_or_phone")
        password = data.get("password")

        if not email_or_phone or not password:
            return jsonify({
                "message": "Email/phone and password are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute(
    """
    SELECT
        u.user_id,
        u.full_name,
        u.business_name,
        u.email,
        u.phone,
        u.password_hash,
        u.city,
        u.state,
        u.pincode,
        u.delivery_address,
        u.is_farmer_registered,

        fp.farmer_id,
        fp.farm_name,
        fp.village,
        fp.taluka,
        fp.district,
        fp.state AS farm_state,
        fp.pincode AS farm_pincode,
        fp.farm_size,
        fp.farm_size_unit,
        fp.main_crops,
        fp.farming_type,
        fp.farm_description

    FROM users u

    LEFT JOIN farmer_profiles fp
        ON u.user_id = fp.user_id

    WHERE u.email = %s
       OR u.phone = %s
    """,
    (email_or_phone, email_or_phone)
)
        
        user = cursor.fetchone()

        if not user:
            return jsonify({
                "message": "User not found"
            }), 404

        if not check_password_hash(
            user["password_hash"],
            password
        ):
            return jsonify({
                "message": "Invalid password"
            }), 401

        user.pop("password_hash")

        return jsonify({
            "message": "Login successful",
            "user": user
        }), 200

    except Exception as error:
        return jsonify({
            "message": "Login failed",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# REGISTER FARMER
# ============================================================

@app.route("/api/farmer/register", methods=["POST"])
def register_farmer():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        user_id = data.get("user_id")
        farm_name = data.get("farm_name")
        village = data.get("village")
        taluka = data.get("taluka")
        district = data.get("district")
        state = data.get("state")
        pincode = data.get("pincode")

        farm_size = data.get("farm_size")
        farm_size_unit = data.get("farm_size_unit")

        main_crops = data.get("main_crops")
        farming_type = data.get("farming_type")
        farm_description = data.get("farm_description")
        verification_document = data.get("verification_document")

        if not user_id or not farm_name:
            return jsonify({
                "message": "User ID and farm name are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT user_id
            FROM users
            WHERE user_id = %s
            """,
            (user_id,)
        )

        user = cursor.fetchone()

        if not user:
            return jsonify({
                "message": "User not found"
            }), 404

        cursor.execute(
            """
            SELECT farmer_id
            FROM farmer_profiles
            WHERE user_id = %s
            """,
            (user_id,)
        )

        existing_farmer = cursor.fetchone()

        if existing_farmer:
            return jsonify({
                "message": "Farmer profile already exists",
                "farmer_id": existing_farmer["farmer_id"]
            }), 409

        cursor.execute(
            """
            INSERT INTO farmer_profiles (
                user_id,
                farm_name,
                village,
                taluka,
                district,
                state,
                pincode,
                farm_size,
                farm_size_unit,
                main_crops,
                farming_type,
                farm_description,
                verification_document
            )
            VALUES (
                %s, %s, %s, %s, %s,
                %s, %s, %s, %s, %s,
                %s, %s, %s
            )
            """,
            (
                user_id,
                farm_name,
                village,
                taluka,
                district,
                state,
                pincode,
                farm_size,
                farm_size_unit,
                main_crops,
                farming_type,
                farm_description,
                verification_document
            )
        )

        farmer_id = cursor.lastrowid

        cursor.execute(
            """
            UPDATE users
            SET is_farmer_registered = TRUE
            WHERE user_id = %s
            """,
            (user_id,)
        )

        connection.commit()

        return jsonify({
            "message": "Farmer profile created successfully",
            "farmer_id": farmer_id,
            "farmer_mode": True
        }), 201

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({
            "message": "Failed to create farmer profile",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# ADD PRODUCT
# ============================================================

@app.route("/api/products", methods=["POST"])
def add_product():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        farmer_id = data.get("farmer_id")
        product_name = (data.get("product_name") or "").strip()
        category = data.get("category")
        unit = data.get("unit", "kg")
        harvest_date = data.get("harvest_date")
        location = data.get("location")
        farming_type = data.get("farming_type")
        image_url = data.get("image_url")
        description = data.get("description")
        variety = data.get("variety", "")
        quality_grade = data.get("quality_grade", "Grade A")
        packaging_type = data.get("packaging_type", "")

        if not farmer_id or not product_name:
            return jsonify({
                "message": "Farmer ID and product name are required"
            }), 400

        try:
            available_quantity = float(data.get("available_quantity"))
            price_per_kg = float(data.get("price_per_kg"))
            min_order_quantity = float(data.get("min_order_quantity", 100))
        except (TypeError, ValueError):
            return jsonify({
                "message": "Quantity, price and minimum order must be valid numbers"
            }), 400

        if not (0 < available_quantity < float("inf")):
            return jsonify({
                "message": "Available quantity must be a positive finite number"
            }), 400

        if not (0 < price_per_kg < float("inf")):
            return jsonify({
                "message": "Price must be a positive finite number"
            }), 400

        if not (0 < min_order_quantity < float("inf")):
            return jsonify({
                "message": "Minimum order must be a positive finite number"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT farmer_id
            FROM farmer_profiles
            WHERE farmer_id = %s
            """,
            (farmer_id,)
        )

        if not cursor.fetchone():
            return jsonify({
                "message": "Farmer profile not found"
            }), 404

        cursor.execute(
            """
            INSERT INTO products (
                farmer_id,
                product_name,
                category,
                available_quantity,
                reserved_quantity,
                unit,
                price_per_kg,
                harvest_date,
                location,
                farming_type,
                image_url,
                description,
                variety,
                min_order_quantity,
                quality_grade,
                packaging_type
            )
            VALUES (
                %s, %s, %s, %s, 0,
                %s, %s, %s, %s, %s,
                %s, %s, %s, %s, %s, %s
            )
            """,
            (
                farmer_id,
                product_name,
                category,
                available_quantity,
                unit,
                price_per_kg,
                harvest_date,
                location,
                farming_type,
                image_url,
                description,
                variety,
                min_order_quantity,
                quality_grade,
                packaging_type
            )
        )

        product_id = cursor.lastrowid
        connection.commit()

        return jsonify({
            "message": "Product added successfully",
            "product_id": product_id
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("Failed to add product")

        return jsonify({
            "message": "Failed to add product"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


@app.route("/api/products/<int:product_id>", methods=["PUT"])
def update_product(product_id):
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        farmer_id = data.get("farmer_id")
        product_name = (data.get("product_name") or "").strip()

        if not farmer_id or not product_name:
            return jsonify({
                "message": "Farmer ID and product name are required"
            }), 400

        try:
            available_quantity = float(data.get("available_quantity"))
            price_per_kg = float(data.get("price_per_kg"))
            min_order_quantity = float(data.get("min_order_quantity", 100))
        except (TypeError, ValueError):
            return jsonify({
                "message": "Quantity and price must be valid numbers"
            }), 400

        if not (0 < available_quantity < float("inf")):
            return jsonify({
                "message": "Quantity must be a positive finite number"
            }), 400

        if not (0 < price_per_kg < float("inf")):
            return jsonify({
                "message": "Price must be a positive finite number"
            }), 400
        
        if not (0 < min_order_quantity < float("inf")):
            return jsonify({
                "message": "Minimum order must be a positive finite number"
            }), 400
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT product_id
            FROM products
            WHERE product_id = %s AND farmer_id = %s
            FOR UPDATE
            """,
            (product_id, farmer_id)
        )

        if not cursor.fetchone():
            return jsonify({
                "message": "Product not found for this farmer"
            }), 404

        cursor.execute(
            """
            UPDATE products
            SET product_name = %s,
                category = %s,
                available_quantity = %s,
                unit = %s,
                price_per_kg = %s,
                harvest_date = %s,
                location = %s,
                farming_type = %s,
                image_url = %s,
                description = %s,
                variety = %s,
                min_order_quantity = %s,
                quality_grade = %s,
                packaging_type = %s
            WHERE product_id = %s AND farmer_id = %s
            """,
            (
                product_name,
                data.get("category"),
                available_quantity,
                data.get("unit", "kg"),
                price_per_kg,
                data.get("harvest_date"),
                data.get("location"),
                data.get("farming_type"),
                data.get("image_url"),
                data.get("description"),
                data.get("variety", ""),
                min_order_quantity,
                data.get("quality_grade", "Grade A"),
                data.get("packaging_type", ""),
                product_id,
                farmer_id
            )
        )

        connection.commit()

        return jsonify({
            "message": "Product updated successfully",
            "product_id": product_id
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("Failed to update product")

        return jsonify({
            "message": "Failed to update product"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()

@app.route("/api/products/<int:product_id>", methods=["DELETE"])
def delete_product(product_id):
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}
        farmer_id = data.get("farmer_id")

        if not farmer_id:
            return jsonify({
                "message": "Farmer ID is required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT product_id, reserved_quantity
            FROM products
            WHERE product_id = %s
              AND farmer_id = %s
              AND is_deleted = 0
            FOR UPDATE
            """,
            (product_id, farmer_id)
        )

        product = cursor.fetchone()

        if not product:
            return jsonify({
                "message": "Product not found for this farmer"
            }), 404

        if float(product["reserved_quantity"] or 0) > 0:
            return jsonify({
                "message": "This product has reserved stock and cannot be removed yet"
            }), 409

        cursor.execute(
            """
            UPDATE products
            SET is_deleted = 1
            WHERE product_id = %s AND farmer_id = %s
            """,
            (product_id, farmer_id)
        )

        connection.commit()

        return jsonify({
            "message": "Product removed from listings successfully"
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("Failed to remove product")

        return jsonify({
            "message": "Failed to remove product"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()

# ============================================================
# CREATE REQUIREMENT
# ============================================================

@app.route("/api/requirements", methods=["POST"])
def create_requirement():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        buyer_id = data.get("buyer_id")
        requirement_type = data.get("requirement_type")

        product_name = data.get("product_name")
        category = data.get("category")

        required_quantity = data.get("required_quantity")
        unit = data.get("unit", "kg")

        preferred_price_min = data.get("preferred_price_min")
        preferred_price_max = data.get("preferred_price_max")

        delivery_location = data.get("delivery_location")
        required_date = data.get("required_date")

        preferred_harvest_period = data.get(
            "preferred_harvest_period"
        )

        farming_type = data.get("farming_type")
        additional_notes = data.get("additional_notes")

        if not buyer_id:
            return jsonify({
                "message": "Buyer ID is required"
            }), 400

        if requirement_type not in ["BULK", "ADVANCE"]:
            return jsonify({
                "message": "Requirement type must be BULK or ADVANCE"
            }), 400

        if not product_name:
            return jsonify({
                "message": "Product name is required"
            }), 400

        if required_quantity is None:
            return jsonify({
                "message": "Required quantity is required"
            }), 400

        if not delivery_location:
            return jsonify({
                "message": "Delivery location is required"
            }), 400

        try:
            required_quantity = float(required_quantity)

            if preferred_price_min is not None:
                preferred_price_min = float(preferred_price_min)

            if preferred_price_max is not None:
                preferred_price_max = float(preferred_price_max)

        except (TypeError, ValueError):
            return jsonify({
                "message": "Quantity and price must contain valid numbers"
            }), 400

        if required_quantity <= 0:
            return jsonify({
                "message": "Required quantity must be greater than 0"
            }), 400

        if (
            preferred_price_min is not None
            and preferred_price_max is not None
            and preferred_price_min > preferred_price_max
        ):
            return jsonify({
                "message": "Minimum price cannot be greater than maximum price"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT user_id
            FROM users
            WHERE user_id = %s
            """,
            (buyer_id,)
        )

        buyer = cursor.fetchone()

        if not buyer:
            return jsonify({
                "message": "Buyer not found"
            }), 404

        cursor.execute(
            """
            INSERT INTO requirements (
                buyer_id,
                requirement_type,
                product_name,
                category,
                required_quantity,
                booked_quantity,
                unit,
                preferred_price_min,
                preferred_price_max,
                delivery_location,
                required_date,
                preferred_harvest_period,
                farming_type,
                additional_notes,
                status
            )
            VALUES (
                %s, %s, %s, %s, %s,
                0,
                %s, %s, %s, %s, %s,
                %s, %s, %s,
                'ACTIVE'
            )
            """,
            (
                buyer_id,
                requirement_type,
                product_name,
                category,
                required_quantity,
                unit,
                preferred_price_min,
                preferred_price_max,
                delivery_location,
                required_date,
                preferred_harvest_period,
                farming_type,
                additional_notes
            )
        )

        connection.commit()

        return jsonify({
            "message": "Requirement created successfully",
            "requirement_id": cursor.lastrowid,
            "requirement_type": requirement_type
        }), 201

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({
            "message": "Failed to create requirement",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# SUBMIT FARMER OFFER
# ============================================================

@app.route("/api/offers", methods=["POST"])
def submit_offer():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        requirement_id = data.get("requirement_id")
        farmer_id = data.get("farmer_id")
        product_id = data.get("product_id")

        offered_quantity = data.get("offered_quantity")
        offered_price_per_kg = data.get("offered_price_per_kg")

        available_date = data.get("available_date")
        notes = data.get("notes")

        if not requirement_id or not farmer_id or not product_id:
            return jsonify({
                "message": "Requirement ID, Farmer ID and Product ID are required"
            }), 400

        if offered_quantity is None or offered_price_per_kg is None:
            return jsonify({
                "message": "Offered quantity and price are required"
            }), 400

        try:
            offered_quantity = float(offered_quantity)
            offered_price_per_kg = float(
                offered_price_per_kg
            )

        except (TypeError, ValueError):
            return jsonify({
                "message": "Quantity and price must be valid numbers"
            }), 400

        if offered_quantity <= 0:
            return jsonify({
                "message": "Offered quantity must be greater than 0"
            }), 400

        if offered_price_per_kg <= 0:
            return jsonify({
                "message": "Offered price must be greater than 0"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        # Lock buyer requirement
        cursor.execute(
            """
            SELECT
                requirement_id,
                buyer_id,
                product_name,
                required_quantity,
                booked_quantity,
                status
            FROM requirements
            WHERE requirement_id = %s
            FOR UPDATE
            """,
            (requirement_id,)
        )

        requirement = cursor.fetchone()

        if not requirement:
            return jsonify({
                "message": "Requirement not found"
            }), 404

        if requirement["status"] in ["FULFILLED", "CLOSED"]:
            return jsonify({
                "message": "This requirement is no longer accepting offers"
            }), 400

        required_quantity = float(
            requirement["required_quantity"]
        )

        booked_quantity = float(
            requirement["booked_quantity"]
        )

        remaining_quantity = (
            required_quantity - booked_quantity
        )

        if offered_quantity > remaining_quantity:
            return jsonify({
                "message":
                    f"Buyer only requires {remaining_quantity} more."
            }), 400

        # Lock farmer product
        cursor.execute(
            """
            SELECT
                product_id,
                farmer_id,
                product_name,
                available_quantity,
                reserved_quantity
            FROM products
            WHERE product_id = %s
            FOR UPDATE
            """,
            (product_id,)
        )

        product = cursor.fetchone()

        if not product:
            return jsonify({
                "message": "Product not found"
            }), 404

        if int(product["farmer_id"]) != int(farmer_id):
            return jsonify({
                "message": "This product does not belong to this farmer"
            }), 403

        if (
            product["product_name"].strip().lower()
            != requirement["product_name"].strip().lower()
        ):
            return jsonify({
                "message": "Product does not match the buyer requirement"
            }), 400

        available_stock = float(
            product["available_quantity"]
        )

        current_reserved = float(
            product["reserved_quantity"]
        )

        if offered_quantity > available_stock:
            return jsonify({
                "message":
                    f"You only have {available_stock} available."
            }), 400

        # Reserve quantity
        new_available = (
            available_stock - offered_quantity
        )

        new_reserved = (
            current_reserved + offered_quantity
        )

        cursor.execute(
            """
            UPDATE products
            SET
                available_quantity = %s,
                reserved_quantity = %s
            WHERE product_id = %s
            """,
            (
                new_available,
                new_reserved,
                product_id
            )
        )

        cursor.execute(
            """
            INSERT INTO offers (
                requirement_id,
                farmer_id,
                product_id,
                offered_quantity,
                offered_price_per_kg,
                available_date,
                notes,
                status,
                reserved_quantity
            )
            VALUES (
                %s, %s, %s, %s,
                %s, %s, %s,
                'PENDING',
                %s
            )
            """,
            (
                requirement_id,
                farmer_id,
                product_id,
                offered_quantity,
                offered_price_per_kg,
                available_date,
                notes,
                offered_quantity
            )
        )

        offer_id = cursor.lastrowid

        connection.commit()

        return jsonify({
            "message": "Offer submitted successfully",
            "offer_id": offer_id,

            "available_before_offer":
                available_stock,

            "offered_quantity":
                offered_quantity,

            "available_after_offer":
                new_available,

            "reserved_quantity":
                new_reserved,

            "buyer_remaining_quantity":
                remaining_quantity
        }), 201

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({
            "message": "Failed to submit offer",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# ACCEPT OFFER
# ============================================================

@app.route(
    "/api/offers/<int:offer_id>/accept",
    methods=["POST"]
)
def accept_offer(offer_id):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT *
            FROM offers
            WHERE offer_id = %s
            FOR UPDATE
            """,
            (offer_id,)
        )

        offer = cursor.fetchone()

        if not offer:
            return jsonify({
                "message": "Offer not found"
            }), 404

        if offer["status"] != "PENDING":
            return jsonify({
                "message": "Only pending offers can be accepted"
            }), 400

        requirement_id = offer["requirement_id"]
        product_id = offer["product_id"]
        farmer_id = offer["farmer_id"]

        offered_quantity = float(
            offer["offered_quantity"]
        )

        offered_price = float(
            offer["offered_price_per_kg"]
        )

        cursor.execute(
            """
            SELECT *
            FROM requirements
            WHERE requirement_id = %s
            FOR UPDATE
            """,
            (requirement_id,)
        )

        requirement = cursor.fetchone()

        if not requirement:
            return jsonify({
                "message": "Requirement not found"
            }), 404

        required_quantity = float(
            requirement["required_quantity"]
        )

        booked_quantity = float(
            requirement["booked_quantity"]
        )

        remaining_quantity = (
            required_quantity - booked_quantity
        )

        if offered_quantity > remaining_quantity:
            return jsonify({
                "message":
                    f"This offer exceeds the remaining required quantity of {remaining_quantity}"
            }), 400

        cursor.execute(
            """
            SELECT *
            FROM products
            WHERE product_id = %s
            FOR UPDATE
            """,
            (product_id,)
        )

        product = cursor.fetchone()

        if not product:
            return jsonify({
                "message": "Product not found"
            }), 404

        current_reserved = float(
            product["reserved_quantity"]
        )

        if current_reserved < offered_quantity:
            return jsonify({
                "message": "Reserved stock is lower than the offer quantity"
            }), 400

        # Reserved quantity becomes committed.
        # Do NOT subtract available stock again.
        new_reserved_quantity = (
            current_reserved - offered_quantity
        )

        cursor.execute(
            """
            UPDATE products
            SET reserved_quantity = %s
            WHERE product_id = %s
            """,
            (
                new_reserved_quantity,
                product_id
            )
        )

        # Update buyer requirement
        new_booked_quantity = (
            booked_quantity + offered_quantity
        )

        new_remaining_quantity = (
            required_quantity - new_booked_quantity
        )

        if new_booked_quantity >= required_quantity:
            requirement_status = "FULFILLED"
        else:
            requirement_status = "PARTIALLY_FULFILLED"

        cursor.execute(
            """
            UPDATE requirements
            SET
                booked_quantity = %s,
                status = %s
            WHERE requirement_id = %s
            """,
            (
                new_booked_quantity,
                requirement_status,
                requirement_id
            )
        )

        # Accept offer
        cursor.execute(
            """
            UPDATE offers
            SET
                status = 'ACCEPTED',
                reserved_quantity = 0
            WHERE offer_id = %s
            """,
            (offer_id,)
        )

        # Create order
        order_number = (
            "AGR-" +
            uuid.uuid4().hex[:8].upper()
        )

        total_amount = (
            offered_quantity * offered_price
        )

        cursor.execute(
            """
            INSERT INTO orders (
                order_number,
                requirement_id,
                offer_id,
                buyer_id,
                farmer_id,
                product_id,
                quantity,
                unit_price,
                total_amount,
                delivery_location,
                delivery_date,
                status
            )
            VALUES (
                %s, %s, %s, %s,
                %s, %s, %s, %s,
                %s, %s, %s,
                'CONFIRMED'
            )
            """,
            (
                order_number,
                requirement_id,
                offer_id,
                requirement["buyer_id"],
                farmer_id,
                product_id,
                offered_quantity,
                offered_price,
                total_amount,
                requirement["delivery_location"],
                requirement["required_date"]
            )
        )

        order_id = cursor.lastrowid

        cursor.execute(
            """
            INSERT INTO order_status_history (
                order_id,
                status,
                note
            )
            VALUES (
                %s,
                'CONFIRMED',
                %s
            )
            """,
            (
                order_id,
                "Order created after buyer accepted farmer offer"
            )
        )

        connection.commit()

        return jsonify({
            "message":
                "Offer accepted successfully. Order created.",

            "order_id":
                order_id,

            "order_number":
                order_number,

            "booked_quantity":
                new_booked_quantity,

            "remaining_quantity":
                new_remaining_quantity,

            "requirement_status":
                requirement_status
        }), 200

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({
            "message": "Failed to accept offer",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# REJECT OFFER
# ============================================================

@app.route(
    "/api/offers/<int:offer_id>/reject",
    methods=["POST"]
)
def reject_offer(offer_id):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT *
            FROM offers
            WHERE offer_id = %s
            FOR UPDATE
            """,
            (offer_id,)
        )

        offer = cursor.fetchone()

        if not offer:
            return jsonify({
                "message": "Offer not found"
            }), 404

        if offer["status"] != "PENDING":
            return jsonify({
                "message": "Only pending offers can be rejected"
            }), 400

        product_id = offer["product_id"]

        reserved_quantity = float(
            offer["reserved_quantity"]
        )

        cursor.execute(
            """
            SELECT *
            FROM products
            WHERE product_id = %s
            FOR UPDATE
            """,
            (product_id,)
        )

        product = cursor.fetchone()

        if not product:
            return jsonify({
                "message": "Product not found"
            }), 404

        available_quantity = float(
            product["available_quantity"]
        )

        product_reserved = float(
            product["reserved_quantity"]
        )

        if product_reserved < reserved_quantity:
            return jsonify({
                "message": "Reserved stock does not match this offer"
            }), 400

        # Return reserved stock to available stock
        new_available = (
            available_quantity +
            reserved_quantity
        )

        new_reserved = (
            product_reserved -
            reserved_quantity
        )

        cursor.execute(
            """
            UPDATE products
            SET
                available_quantity = %s,
                reserved_quantity = %s
            WHERE product_id = %s
            """,
            (
                new_available,
                new_reserved,
                product_id
            )
        )

        cursor.execute(
            """
            UPDATE offers
            SET
                status = 'REJECTED',
                reserved_quantity = 0
            WHERE offer_id = %s
            """,
            (offer_id,)
        )

        connection.commit()

        return jsonify({
            "message": "Offer rejected successfully",
            "available_quantity": new_available,
            "reserved_quantity": new_reserved
        }), 200

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({
            "message": "Failed to reject offer",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# UPDATE ORDER STATUS
# ============================================================

@app.route(
    "/api/orders/<int:order_id>/status",
    methods=["PUT"]
)
def update_order_status(order_id):
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        new_status = data.get("status")

        allowed_statuses = [
            "CONFIRMED",
            "PREPARING",
            "DISPATCHED",
            "DELIVERED"
        ]

        if new_status not in allowed_statuses:
            return jsonify({
                "message": "Invalid order status"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                order_id,
                status
            FROM orders
            WHERE order_id = %s
            FOR UPDATE
            """,
            (order_id,)
        )

        order = cursor.fetchone()

        if not order:
            return jsonify({
                "message": "Order not found"
            }), 404

        current_status = order["status"]

        status_flow = {
            "CONFIRMED": "PREPARING",
            "PREPARING": "DISPATCHED",
            "DISPATCHED": "DELIVERED"
        }

        if current_status == "DELIVERED":
            return jsonify({
                "message": "Delivered order cannot be updated"
            }), 400

        expected_next_status = status_flow.get(
            current_status
        )

        if new_status != expected_next_status:
            return jsonify({
                "message":
                    f"Order can only move from {current_status} to {expected_next_status}"
            }), 400

        cursor.execute(
            """
            UPDATE orders
            SET status = %s
            WHERE order_id = %s
            """,
            (
                new_status,
                order_id
            )
        )

        cursor.execute(
            """
            INSERT INTO order_status_history (
                order_id,
                status,
                note
            )
            VALUES (%s, %s, %s)
            """,
            (
                order_id,
                new_status,
                f"Order status changed from {current_status} to {new_status}"
            )
        )

        connection.commit()

        return jsonify({
            "message": "Order status updated successfully",
            "order_id": order_id,
            "old_status": current_status,
            "new_status": new_status
        }), 200

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({
            "message": "Failed to update order status",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# GET PRODUCTS
# ============================================================

@app.route("/api/products", methods=["GET"])
def get_products():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()

        cursor = connection.cursor(
            dictionary=True
        )

        cursor.execute(
            """
            SELECT
                p.product_id,
                p.product_name,
                p.category,
                p.available_quantity,
                p.reserved_quantity,
                p.unit,
                p.price_per_kg,
                p.harvest_date,
                p.location,
                p.farming_type,
                p.image_url,
                p.description,
                p.variety,
                p.min_order_quantity,
                p.quality_grade,
                p.packaging_type,

                f.farmer_id,

                u.full_name
                    AS farmer_name

            FROM products p

            JOIN farmer_profiles f
                ON p.farmer_id =
                   f.farmer_id

            JOIN users u
                ON f.user_id =
                   u.user_id
            WHERE p.is_deleted = 0
            ORDER BY
                p.created_at DESC
            """
        )

        products = cursor.fetchall()

        return jsonify(products), 200

    except Exception as error:
        return jsonify({
            "message": "Failed to fetch products",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# GET REQUIREMENTS
# ============================================================

@app.route("/api/requirements", methods=["GET"])
def get_requirements():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()

        cursor = connection.cursor(
            dictionary=True
        )

        cursor.execute(
            """
            SELECT
                r.*,

                u.full_name
                    AS buyer_name,

                (
                    r.required_quantity -
                    r.booked_quantity
                )
                    AS remaining_quantity

            FROM requirements r

            JOIN users u
                ON r.buyer_id =
                   u.user_id

            ORDER BY
                r.created_at DESC
            """
        )

        requirements = cursor.fetchall()

        return jsonify(requirements), 200

    except Exception as error:
        return jsonify({
            "message": "Failed to fetch requirements",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# GET OFFERS
# ============================================================

@app.route("/api/offers", methods=["GET"])
def get_offers():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()

        cursor = connection.cursor(
            dictionary=True
        )

        cursor.execute(
            """
            SELECT
                o.offer_id,
                o.requirement_id,
                o.farmer_id,
                o.product_id,
                o.offered_quantity,
                o.offered_price_per_kg,
                o.available_date,
                o.notes,
                o.status,
                o.reserved_quantity,
                o.submitted_at,

                r.product_name,
                r.buyer_id,

                buyer.full_name
                    AS buyer_name,

                farmer_user.full_name
                    AS farmer_name,

                fp.farm_name,
                fp.village,
                fp.district,
                fp.state

            FROM offers o

            JOIN requirements r
                ON o.requirement_id =
                   r.requirement_id

            JOIN users buyer
                ON r.buyer_id =
                   buyer.user_id

            JOIN farmer_profiles fp
                ON o.farmer_id =
                   fp.farmer_id

            JOIN users farmer_user
                ON fp.user_id =
                   farmer_user.user_id

            ORDER BY
                o.submitted_at DESC
            """
        )

        offers = cursor.fetchall()

        return jsonify(offers), 200

    except Exception as error:
        return jsonify({
            "message": "Failed to fetch offers",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# GET ORDERS
# ============================================================

@app.route("/api/orders", methods=["GET"])
def get_orders():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()

        cursor = connection.cursor(
            dictionary=True
        )

        cursor.execute(
            """
            SELECT
                o.order_id,
                o.order_number,
                o.requirement_id,
                o.offer_id,
                o.buyer_id,
                o.farmer_id,
                o.product_id,
                o.quantity,
                o.unit_price,
                o.total_amount,
                o.delivery_location,
                o.delivery_date,
                o.status,
                o.order_date,

                p.product_name,

                buyer.full_name
                    AS buyer_name,

                farmer_user.full_name
                    AS farmer_name

            FROM orders o

            LEFT JOIN products p
                ON o.product_id =
                   p.product_id

            JOIN users buyer
                ON o.buyer_id =
                   buyer.user_id

            JOIN farmer_profiles fp
                ON o.farmer_id =
                   fp.farmer_id

            JOIN users farmer_user
                ON fp.user_id =
                   farmer_user.user_id

            ORDER BY
                o.order_date DESC
            """
        )

        orders = cursor.fetchall()

        return jsonify(orders), 200

    except Exception as error:
        return jsonify({
            "message": "Failed to fetch orders",
            "error": str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ============================================================
# RUN FLASK
# ============================================================

if __name__ == "__main__":
    app.run(
        debug=True,
        port=5001
    )