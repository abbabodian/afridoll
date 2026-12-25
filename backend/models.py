"""
Modèles de données AfriDoll (SQLAlchemy).
Chaque modèle expose une méthode to_dict() pour l'API JSON.
Les champs textuels existent en français (_fr) et anglais (_en) : le site est bilingue.
"""
from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Category(db.Model):
    """Catégorie du catalogue (ex: perruques tressées, afro & textures naturelles)."""
    __tablename__ = "categories"
    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(80), unique=True, nullable=False)
    name_fr = db.Column(db.String(120), nullable=False)
    name_en = db.Column(db.String(120), nullable=False)
    description_fr = db.Column(db.Text, default="")
    description_en = db.Column(db.Text, default="")
    image = db.Column(db.String(200), default="")

    products = db.relationship("Product", back_populates="category")

    def to_dict(self):
        return {
            "id": self.id,
            "slug": self.slug,
            "name_fr": self.name_fr,
            "name_en": self.name_en,
            "description_fr": self.description_fr,
            "description_en": self.description_en,
            "image": self.image,
        }


class Product(db.Model):
    """Produit du catalogue (une perruque)."""
    __tablename__ = "products"
    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(120), unique=True, nullable=False)
    name_fr = db.Column(db.String(160), nullable=False)
    name_en = db.Column(db.String(160), nullable=False)
    description_fr = db.Column(db.Text, default="")
    description_en = db.Column(db.Text, default="")
    price = db.Column(db.Integer, nullable=False)  # en FCFA
    old_price = db.Column(db.Integer, nullable=True)  # prix barré (promo)

    category_id = db.Column(db.Integer, db.ForeignKey("categories.id"))
    category = db.relationship("Category", back_populates="products")

    # Caractéristiques
    texture = db.Column(db.String(80), default="")        # ex: Straight, Curly, Wavy
    braid_size = db.Column(db.String(80), default="")      # ex: Medium, Small
    material = db.Column(db.String(120), default="")       # ex: Fibre premium
    cap_type = db.Column(db.String(120), default="")       # ex: Lace frontal
    color = db.Column(db.String(80), default="")           # couleur principale

    stock = db.Column(db.Integer, default=0)
    is_new = db.Column(db.Boolean, default=False)
    is_bestseller = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    collection = db.Column(db.String(120), default="")     # collection éditoriale
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # JSON stockés en texte : images (liste), longueurs & couleurs (variantes)
    images = db.Column(db.Text, default="[]")
    lengths = db.Column(db.Text, default="[]")   # ex: ["18\"", "22\"", "26\""]
    colors = db.Column(db.Text, default="[]")    # ex: ["Noir 1B", "Caramel 30"]
    rating = db.Column(db.Float, default=5.0)
    reviews_count = db.Column(db.Integer, default=0)

    reviews = db.relationship("Review", back_populates="product", cascade="all, delete-orphan")

    def _json(self, field):
        import json
        try:
            return json.loads(field or "[]")
        except Exception:
            return []

    def to_dict(self, full=False):
        data = {
            "id": self.id,
            "slug": self.slug,
            "name_fr": self.name_fr,
            "name_en": self.name_en,
            "price": self.price,
            "old_price": self.old_price,
            "category_id": self.category_id,
            "is_active": self.is_active,
            "category": self.category.slug if self.category else None,
            "category_name_fr": self.category.name_fr if self.category else None,
            "category_name_en": self.category.name_en if self.category else None,
            "texture": self.texture,
            "color": self.color,
            "stock": self.stock,
            "is_new": self.is_new,
            "is_bestseller": self.is_bestseller,
            "collection": self.collection,
            "images": self._json(self.images),
            "rating": self.rating,
            "reviews_count": self.reviews_count,
        }
        if full:
            data.update({
                "description_fr": self.description_fr,
                "description_en": self.description_en,
                "braid_size": self.braid_size,
                "material": self.material,
                "cap_type": self.cap_type,
                "lengths": self._json(self.lengths),
                "colors": self._json(self.colors),
                "reviews": [r.to_dict() for r in self.reviews],
            })
        return data


class Review(db.Model):
    """Avis client sur un produit."""
    __tablename__ = "reviews"
    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey("products.id"))
    author = db.Column(db.String(120), nullable=False)
    rating = db.Column(db.Integer, default=5)
    comment = db.Column(db.Text, default="")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    product = db.relationship("Product", back_populates="reviews")

    def to_dict(self):
        return {
            "id": self.id,
            "author": self.author,
            "rating": self.rating,
            "comment": self.comment,
            "date": self.created_at.strftime("%d/%m/%Y"),
        }


class PromoCode(db.Model):
    """Code promotionnel (réduction en %)."""
    __tablename__ = "promo_codes"
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(40), unique=True, nullable=False)
    percent = db.Column(db.Integer, default=0)
    active = db.Column(db.Boolean, default=True)

    def to_dict(self):
        return {"code": self.code, "percent": self.percent, "active": self.active}


class Order(db.Model):
    """Commande client."""
    __tablename__ = "orders"
    id = db.Column(db.Integer, primary_key=True)
    reference = db.Column(db.String(40), unique=True, nullable=False)

    # Client
    customer_name = db.Column(db.String(160), nullable=False)
    customer_email = db.Column(db.String(160), nullable=False)
    customer_phone = db.Column(db.String(60), default="")

    # Livraison
    address = db.Column(db.Text, default="")
    city = db.Column(db.String(120), default="")
    country = db.Column(db.String(120), default="")
    shipping_zone = db.Column(db.String(60), default="")
    shipping_fee = db.Column(db.Integer, default=0)

    # Montants
    subtotal = db.Column(db.Integer, default=0)
    discount = db.Column(db.Integer, default=0)
    promo_code = db.Column(db.String(40), default="")
    total = db.Column(db.Integer, default=0)

    payment_method = db.Column(db.String(60), default="")
    payment_status = db.Column(db.String(30), default="non payé")  # non payé, en attente, payé, échoué
    payment_token = db.Column(db.String(120), default="")          # jeton PayDunya
    status = db.Column(db.String(40), default="en attente")  # en attente, confirmée, expédiée, livrée, annulée
    note = db.Column(db.Text, default="")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    items = db.relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "reference": self.reference,
            "customer_name": self.customer_name,
            "customer_email": self.customer_email,
            "customer_phone": self.customer_phone,
            "address": self.address,
            "city": self.city,
            "country": self.country,
            "shipping_zone": self.shipping_zone,
            "shipping_fee": self.shipping_fee,
            "subtotal": self.subtotal,
            "discount": self.discount,
            "promo_code": self.promo_code,
            "total": self.total,
            "payment_method": self.payment_method,
            "payment_status": self.payment_status,
            "status": self.status,
            "note": self.note,
            "date": self.created_at.strftime("%d/%m/%Y %H:%M"),
            "items": [i.to_dict() for i in self.items],
        }


class OrderItem(db.Model):
    """Ligne d'une commande."""
    __tablename__ = "order_items"
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"))
    product_id = db.Column(db.Integer, db.ForeignKey("products.id"))
    product_name = db.Column(db.String(160))
    image = db.Column(db.String(200), default="")
    length = db.Column(db.String(40), default="")
    color = db.Column(db.String(80), default="")
    unit_price = db.Column(db.Integer, default=0)
    quantity = db.Column(db.Integer, default=1)

    order = db.relationship("Order", back_populates="items")

    def to_dict(self):
        return {
            "product_id": self.product_id,
            "product_name": self.product_name,
            "image": self.image,
            "length": self.length,
            "color": self.color,
            "unit_price": self.unit_price,
            "quantity": self.quantity,
            "line_total": self.unit_price * self.quantity,
        }


class ContactMessage(db.Model):
    """Message envoyé via le formulaire de contact."""
    __tablename__ = "contact_messages"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(160), nullable=False)
    email = db.Column(db.String(160), nullable=False)
    subject = db.Column(db.String(200), default="")
    message = db.Column(db.Text, default="")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    read = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "subject": self.subject,
            "message": self.message,
            "date": self.created_at.strftime("%d/%m/%Y %H:%M"),
            "read": self.read,
        }


class Admin(db.Model):
    """Compte administrateur."""
    __tablename__ = "admins"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(160), unique=True, nullable=False)
    password_hash = db.Column(db.String(300), nullable=False)


class Subscriber(db.Model):
    """Abonné à la newsletter."""
    __tablename__ = "subscribers"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(160), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "date": self.created_at.strftime("%d/%m/%Y %H:%M"),
        }