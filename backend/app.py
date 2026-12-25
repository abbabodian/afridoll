"""
AfriDoll — API e-commerce (Flask).
Expose une API REST consommée par le frontend React.

Lancement :
    python app.py
    (API disponible sur http://localhost:5000)
"""
import os
import jwt
import uuid
import random
import string
from werkzeug.utils import secure_filename
from datetime import datetime, timedelta, timezone
from functools import wraps

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash

from config import Config
from models import (
    db, Category, Product, Review, PromoCode,
    Order, OrderItem, ContactMessage, Admin, Subscriber,
)
import payments


def create_app():
    app = Flask(__name__, static_folder="static")
    app.config.from_object(Config)
    db.init_app(app)
    CORS(app)  # autorise les requêtes du frontend React

    # ------------------------------------------------------------------ #
    #  Utilitaires                                                        #
    # ------------------------------------------------------------------ #
    def make_token(admin):
        payload = {
            "admin_id": admin.id,
            "email": admin.email,
            "exp": datetime.now(timezone.utc) + timedelta(hours=app.config["JWT_EXP_HOURS"]),
        }
        return jwt.encode(payload, app.config["SECRET_KEY"], algorithm="HS256")

    def admin_required(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            auth = request.headers.get("Authorization", "")
            if not auth.startswith("Bearer "):
                return jsonify({"error": "Authentification requise"}), 401
            token = auth.split(" ", 1)[1]
            try:
                jwt.decode(token, app.config["SECRET_KEY"], algorithms=["HS256"])
            except jwt.ExpiredSignatureError:
                return jsonify({"error": "Session expirée"}), 401
            except jwt.InvalidTokenError:
                return jsonify({"error": "Jeton invalide"}), 401
            return f(*args, **kwargs)
        return wrapper

    def send_email(to, subject, body):
        """Envoi d'e-mail. Simulé (console) si MAIL_ENABLED=false."""
        if not app.config["MAIL_ENABLED"]:
            print("\n===== E-MAIL (simulé) =====")
            print(f"À       : {to}")
            print(f"Objet   : {subject}")
            print(body)
            print("===========================\n")
            return
        try:
            import smtplib
            from email.mime.text import MIMEText
            msg = MIMEText(body, "plain", "utf-8")
            msg["Subject"] = subject
            msg["From"] = app.config["MAIL_USERNAME"]
            msg["To"] = to
            with smtplib.SMTP(app.config["MAIL_SERVER"], app.config["MAIL_PORT"]) as s:
                s.starttls()
                s.login(app.config["MAIL_USERNAME"], app.config["MAIL_PASSWORD"])
                s.send_message(msg)
        except Exception as e:
            print(f"[E-mail] Échec d'envoi : {e}")

    def gen_reference():
        return "AD-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=8))

    # ------------------------------------------------------------------ #
    #  Fichiers statiques (images produits)                              #
    # ------------------------------------------------------------------ #
    @app.route("/images/<path:filename>")
    def images(filename):
        return send_from_directory(os.path.join(app.static_folder, "images"), filename)

    # ------------------------------------------------------------------ #
    #  Infos marque + config publique                                    #
    # ------------------------------------------------------------------ #
    @app.route("/api/config")
    def public_config():
        return jsonify({
            "brand": app.config["BRAND_NAME"],
            "phone": app.config["BRAND_PHONE"],
            "whatsapp": app.config["BRAND_WHATSAPP"],
            "email": app.config["BRAND_EMAIL"],
            "instagram": app.config["BRAND_INSTAGRAM"],
            "currency": app.config["CURRENCY"],
            "shipping_zones": app.config["SHIPPING_ZONES"],
        })

    # ------------------------------------------------------------------ #
    #  Catégories                                                        #
    # ------------------------------------------------------------------ #
    @app.route("/api/categories")
    def list_categories():
        return jsonify([c.to_dict() for c in Category.query.all()])

    # ------------------------------------------------------------------ #
    #  Produits (avec filtres)                                           #
    # ------------------------------------------------------------------ #
    @app.route("/api/products")
    def list_products():
        q = Product.query.filter_by(is_active=True)

        category = request.args.get("category")
        texture = request.args.get("texture")
        color = request.args.get("color")
        collection = request.args.get("collection")
        search = request.args.get("search")
        in_stock = request.args.get("in_stock")
        is_new = request.args.get("is_new")
        bestseller = request.args.get("bestseller")
        sort = request.args.get("sort", "recent")

        if category:
            cat = Category.query.filter_by(slug=category).first()
            if cat:
                q = q.filter_by(category_id=cat.id)
        if texture:
            q = q.filter(Product.texture.ilike(f"%{texture}%"))
        if color:
            q = q.filter(Product.color.ilike(f"%{color}%"))
        if collection:
            q = q.filter(Product.collection.ilike(f"%{collection}%"))
        if search:
            like = f"%{search}%"
            q = q.filter(db.or_(Product.name_fr.ilike(like), Product.name_en.ilike(like)))
        if in_stock == "true":
            q = q.filter(Product.stock > 0)
        if is_new == "true":
            q = q.filter_by(is_new=True)
        if bestseller == "true":
            q = q.filter_by(is_bestseller=True)

        if sort == "price_asc":
            q = q.order_by(Product.price.asc())
        elif sort == "price_desc":
            q = q.order_by(Product.price.desc())
        elif sort == "rating":
            q = q.order_by(Product.rating.desc())
        else:
            q = q.order_by(Product.created_at.desc())

        return jsonify([p.to_dict() for p in q.all()])

    @app.route("/api/products/<slug>")
    def get_product(slug):
        p = Product.query.filter_by(slug=slug, is_active=True).first()
        if not p:
            return jsonify({"error": "Produit introuvable"}), 404
        data = p.to_dict(full=True)
        # produits similaires (même catégorie)
        similar = (Product.query
                   .filter(Product.category_id == p.category_id, Product.id != p.id, Product.is_active == True)
                   .limit(4).all())
        data["similar"] = [s.to_dict() for s in similar]
        return jsonify(data)

    # ------------------------------------------------------------------ #
    #  Avis                                                              #
    # ------------------------------------------------------------------ #
    @app.route("/api/products/<slug>/reviews", methods=["POST"])
    def add_review(slug):
        p = Product.query.filter_by(slug=slug).first()
        if not p:
            return jsonify({"error": "Produit introuvable"}), 404
        data = request.get_json() or {}
        if not data.get("author") or not data.get("comment"):
            return jsonify({"error": "Nom et commentaire requis"}), 400
        r = Review(
            product_id=p.id,
            author=data["author"][:120],
            rating=int(data.get("rating", 5)),
            comment=data["comment"][:1000],
        )
        db.session.add(r)
        # recalcule la note moyenne
        all_reviews = p.reviews + [r]
        p.reviews_count = len(all_reviews)
        p.rating = round(sum(x.rating for x in all_reviews) / len(all_reviews), 1)
        db.session.commit()
        return jsonify(r.to_dict()), 201

    # ------------------------------------------------------------------ #
    #  Code promo                                                        #
    # ------------------------------------------------------------------ #
    @app.route("/api/promo/validate", methods=["POST"])
    def validate_promo():
        data = request.get_json() or {}
        code = (data.get("code") or "").strip().upper()
        promo = PromoCode.query.filter_by(code=code, active=True).first()
        if not promo:
            return jsonify({"valid": False, "error": "Code promo invalide ou expiré"}), 404
        return jsonify({"valid": True, "code": promo.code, "percent": promo.percent})

    # ------------------------------------------------------------------ #
    #  Commandes                                                         #
    # ------------------------------------------------------------------ #
    @app.route("/api/orders", methods=["POST"])
    def create_order():
        data = request.get_json() or {}
        items = data.get("items", [])
        if not items:
            return jsonify({"error": "Panier vide"}), 400
        for field in ("customer_name", "customer_email"):
            if not data.get(field):
                return jsonify({"error": f"Champ requis : {field}"}), 400

        subtotal = 0
        order_items = []
        for it in items:
            p = Product.query.get(it.get("product_id"))
            if not p:
                continue
            qty = max(1, int(it.get("quantity", 1)))
            if p.stock < qty:
                return jsonify({"error": f"Stock insuffisant pour {p.name_fr}"}), 400
            line = OrderItem(
                product_id=p.id,
                product_name=p.name_fr,
                image=(p._json(p.images)[0] if p._json(p.images) else ""),
                length=it.get("length", ""),
                color=it.get("color", ""),
                unit_price=p.price,
                quantity=qty,
            )
            subtotal += p.price * qty
            order_items.append((line, p, qty))

        if not order_items:
            return jsonify({"error": "Aucun produit valide"}), 400

        # Livraison
        zone_key = data.get("shipping_zone", "dakar")
        zone = app.config["SHIPPING_ZONES"].get(zone_key, app.config["SHIPPING_ZONES"]["dakar"])
        shipping_fee = zone["fee"]

        # Promo
        discount = 0
        promo_code = (data.get("promo_code") or "").strip().upper()
        if promo_code:
            promo = PromoCode.query.filter_by(code=promo_code, active=True).first()
            if promo:
                discount = round(subtotal * promo.percent / 100)

        total = subtotal - discount + shipping_fee

        order = Order(
            reference=gen_reference(),
            customer_name=data["customer_name"],
            customer_email=data["customer_email"],
            customer_phone=data.get("customer_phone", ""),
            address=data.get("address", ""),
            city=data.get("city", ""),
            country=data.get("country", ""),
            shipping_zone=zone_key,
            shipping_fee=shipping_fee,
            subtotal=subtotal,
            discount=discount,
            promo_code=promo_code,
            total=total,
            payment_method=data.get("payment_method", "À la livraison"),
            payment_status="à la livraison" if data.get("payment_method") == "À la livraison" else "non payé",
            # (payment_status pour le paiement en ligne passera à "en attente" puis "payé")
            note=data.get("note", ""),
            status="en attente",
        )
        db.session.add(order)
        db.session.flush()
        for line, p, qty in order_items:
            line.order_id = order.id
            p.stock -= qty  # décrémente le stock
            db.session.add(line)
        db.session.commit()

        # E-mails de confirmation (client + admin)
        body_client = (
            f"Bonjour {order.customer_name},\n\n"
            f"Merci pour votre commande chez AfriDoll !\n"
            f"Référence : {order.reference}\n"
            f"Total : {order.total:,} FCFA\n\n"
            f"Nous vous contacterons rapidement pour la suite.\n\n"
            f"AfriDoll — Afro beauty. Your way."
        )
        send_email(order.customer_email, f"Confirmation de commande {order.reference}", body_client)
        send_email(app.config["ADMIN_EMAIL"], f"Nouvelle commande {order.reference}",
                   f"Nouvelle commande de {order.customer_name} — Total {order.total:,} FCFA")

        data_out = order.to_dict()
        # Seul le "Paiement en ligne" passe par la passerelle PayDunya / démo.
        data_out["requires_payment"] = order.payment_method == "Paiement en ligne"
        return jsonify(data_out), 201

    @app.route("/api/orders/<reference>")
    def track_order(reference):
        order = Order.query.filter_by(reference=reference.upper()).first()
        if not order:
            return jsonify({"error": "Commande introuvable"}), 404
        return jsonify(order.to_dict())

    # ------------------------------------------------------------------ #
    #  Paiement (PayDunya / mode démo)                                   #
    # ------------------------------------------------------------------ #
    @app.route("/api/payments/create", methods=["POST"])
    def payment_create():
        data = request.get_json() or {}
        order = Order.query.filter_by(reference=(data.get("reference") or "").upper()).first()
        if not order:
            return jsonify({"error": "Commande introuvable"}), 404

        result = payments.create_payment(order, app.config)
        if result.get("error"):
            return jsonify({"error": result["error"]}), 502

        order.payment_token = result.get("token", "")
        order.payment_status = "en attente"
        db.session.commit()
        return jsonify({"mode": result["mode"], "checkout_url": result["checkout_url"]})

    @app.route("/api/payments/status/<reference>")
    def payment_status(reference):
        order = Order.query.filter_by(reference=reference.upper()).first()
        if not order:
            return jsonify({"error": "Commande introuvable"}), 404
        # Pour PayDunya, on interroge la passerelle pour rafraîchir le statut
        new_status = payments.confirm_payment(order, app.config)
        if new_status != order.payment_status:
            order.payment_status = new_status
            if new_status == "payé":
                order.status = "confirmée"
            db.session.commit()
        return jsonify({"reference": order.reference, "payment_status": order.payment_status, "status": order.status})

    # --- Webhook PayDunya (notification serveur à serveur) ---
    @app.route("/api/payments/paydunya/callback", methods=["POST"])
    def paydunya_callback():
        data = request.form.to_dict() or (request.get_json(silent=True) or {})
        ref = ""
        # PayDunya renvoie custom_data[order_reference]
        for k, v in data.items():
            if "order_reference" in k:
                ref = v
        order = Order.query.filter_by(reference=ref.upper()).first() if ref else None
        if order:
            status = payments.confirm_payment(order, app.config)
            order.payment_status = status
            if status == "payé":
                order.status = "confirmée"
            db.session.commit()
        return jsonify({"received": True})

    # --- Page de paiement SIMULÉE (mode démo uniquement) ---
    @app.route("/pay/demo/<token>")
    def demo_checkout(token):
        ref = request.args.get("ref", "")
        order = Order.query.filter_by(reference=ref.upper()).first()
        amount = f"{order.total:,}".replace(",", " ") if order else "—"
        site = app.config["SITE_URL"]
        html = f"""<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Paiement AfriDoll (démo)</title>
<style>
  body{{font-family:system-ui,sans-serif;background:#F5E9DF;color:#171313;display:grid;place-items:center;min-height:100vh;margin:0}}
  .box{{background:#fffaf5;border:1px solid rgba(91,54,43,.14);border-radius:18px;padding:40px;max-width:420px;width:92%;text-align:center;box-shadow:0 20px 50px rgba(23,19,19,.14)}}
  h1{{font-size:1.5rem;color:#5B362B;margin:0 0 6px}}
  .tag{{text-transform:uppercase;letter-spacing:.2em;font-size:.7rem;color:#C9826D;margin-bottom:18px}}
  .amount{{font-size:2.4rem;font-weight:700;color:#5B362B;margin:16px 0}}
  .ref{{color:#6b5a52;font-size:.9rem;margin-bottom:24px}}
  .note{{background:#efe0d2;border-radius:10px;padding:10px;font-size:.78rem;color:#6b5a52;margin-bottom:22px}}
  a.btn{{display:block;padding:15px;border-radius:100px;text-decoration:none;font-weight:600;margin-bottom:10px}}
  .pay{{background:#5B362B;color:#fff}} .cancel{{background:transparent;color:#6b5a52;border:1px solid rgba(91,54,43,.2)}}
  .brands{{font-size:.8rem;color:#6b5a52;margin-top:16px}}
</style></head><body>
<div class="box">
  <div class="tag">Paiement sécurisé</div>
  <h1>AfriDoll</h1>
  <div class="ref">Commande {ref}</div>
  <div class="amount">{amount} FCFA</div>
  <div class="note">🔎 MODE DÉMO — aucun argent n'est débité. Ceci simule la passerelle PayDunya. Ajoutez vos clés PayDunya dans <b>.env</b> pour activer le vrai paiement.</div>
  <a class="btn pay" href="{app.config['API_URL']}/pay/demo/{token}/complete?ref={ref}&result=success">✅ Payer {amount} FCFA</a>
  <a class="btn cancel" href="{app.config['API_URL']}/pay/demo/{token}/complete?ref={ref}&result=cancel">Annuler</a>
  <div class="brands">Wave · Orange Money · Carte bancaire</div>
</div></body></html>"""
        return html

    @app.route("/pay/demo/<token>/complete")
    def demo_complete(token):
        from flask import redirect
        ref = request.args.get("ref", "")
        result = request.args.get("result", "cancel")
        order = Order.query.filter_by(reference=ref.upper()).first()
        if order:
            if result == "success":
                order.payment_status = "payé"
                order.status = "confirmée"
                send_email(order.customer_email, f"Paiement reçu — {order.reference}",
                           f"Bonjour {order.customer_name}, nous avons bien reçu votre paiement de {order.total:,} FCFA. Merci !")
            else:
                order.payment_status = "échoué"
            db.session.commit()
        status = "success" if result == "success" else "cancel"
        return redirect(f"{app.config['SITE_URL']}/paiement/retour?ref={ref}&status={status}")

    # ------------------------------------------------------------------ #
    #  Contact                                                           #
    # ------------------------------------------------------------------ #
    @app.route("/api/contact", methods=["POST"])
    def contact():
        data = request.get_json() or {}
        for field in ("name", "email", "message"):
            if not data.get(field):
                return jsonify({"error": f"Champ requis : {field}"}), 400
        msg = ContactMessage(
            name=data["name"][:160],
            email=data["email"][:160],
            subject=data.get("subject", "")[:200],
            message=data["message"][:2000],
        )
        db.session.add(msg)
        db.session.commit()
        send_email(app.config["ADMIN_EMAIL"], f"Message de contact : {msg.subject or '(sans objet)'}",
                   f"De : {msg.name} <{msg.email}>\n\n{msg.message}")
        return jsonify({"success": True, "message": "Message envoyé avec succès"}), 201

    # ------------------------------------------------------------------ #
    #  Newsletter                                                        #
    # ------------------------------------------------------------------ #
    @app.route("/api/newsletter", methods=["POST"])
    def newsletter():
        data = request.get_json() or {}
        email = (data.get("email") or "").strip().lower()
        if "@" not in email or "." not in email:
            return jsonify({"error": "E-mail invalide"}), 400
        if Subscriber.query.filter_by(email=email).first():
            return jsonify({"success": True, "message": "Déjà inscrit"})  # on ne révèle rien
        db.session.add(Subscriber(email=email))
        db.session.commit()
        return jsonify({"success": True, "message": "Inscription réussie"}), 201

    # ------------------------------------------------------------------ #
    #  Authentification admin                                            #
    # ------------------------------------------------------------------ #
    @app.route("/api/admin/login", methods=["POST"])
    def admin_login():
        data = request.get_json() or {}
        admin = Admin.query.filter_by(email=(data.get("email") or "").strip()).first()
        if not admin or not check_password_hash(admin.password_hash, data.get("password", "")):
            return jsonify({"error": "Identifiants incorrects"}), 401
        return jsonify({"token": make_token(admin), "email": admin.email})

    # --- Tableau de bord : statistiques ---
    @app.route("/api/admin/stats")
    @admin_required
    def admin_stats():
        orders = Order.query.all()
        revenue = sum(o.total for o in orders if o.status != "annulée")
        return jsonify({
            "orders_count": len(orders),
            "pending": Order.query.filter_by(status="en attente").count(),
            "revenue": revenue,
            "products_count": Product.query.count(),
            "low_stock": [p.to_dict() for p in Product.query.filter(Product.stock < 3).all()],
            "messages_unread": ContactMessage.query.filter_by(read=False).count(),
            "subscribers_count": Subscriber.query.count(),
        })

    # --- Gestion des commandes ---
    @app.route("/api/admin/orders")
    @admin_required
    def admin_orders():
        orders = Order.query.order_by(Order.created_at.desc()).all()
        return jsonify([o.to_dict() for o in orders])

    @app.route("/api/admin/orders/<int:order_id>", methods=["PATCH"])
    @admin_required
    def admin_update_order(order_id):
        order = Order.query.get_or_404(order_id)
        data = request.get_json() or {}
        if "status" in data:
            order.status = data["status"]
            if data["status"] == "expédiée":
                send_email(order.customer_email, f"Votre commande {order.reference} est expédiée",
                           f"Bonjour {order.customer_name}, votre commande est en route ! Référence {order.reference}.")
        db.session.commit()
        return jsonify(order.to_dict())

    # --- Gestion des produits ---
    @app.route("/api/admin/products")
    @admin_required
    def admin_list_products():
        prods = Product.query.order_by(Product.created_at.desc()).all()
        return jsonify([p.to_dict(full=True) for p in prods])

    @app.route("/api/admin/upload", methods=["POST"])
    @admin_required
    def admin_upload():
        if "file" not in request.files:
            return jsonify({"error": "Aucun fichier"}), 400
        f = request.files["file"]
        if not f.filename:
            return jsonify({"error": "Nom de fichier vide"}), 400
        ext = os.path.splitext(f.filename)[1].lower()
        if ext not in (".jpg", ".jpeg", ".png", ".webp"):
            return jsonify({"error": "Format non supporté (jpg, png, webp)"}), 400
        name = f"{uuid.uuid4().hex[:12]}{ext}"
        folder = os.path.join(app.static_folder, "images")
        os.makedirs(folder, exist_ok=True)
        f.save(os.path.join(folder, secure_filename(name)))
        return jsonify({"path": f"/images/{name}"}), 201

    @app.route("/api/admin/products", methods=["POST"])
    @admin_required
    def admin_create_product():
        import json
        data = request.get_json() or {}
        p = Product(
            slug=data["slug"],
            name_fr=data["name_fr"], name_en=data.get("name_en", data["name_fr"]),
            description_fr=data.get("description_fr", ""), description_en=data.get("description_en", ""),
            price=int(data["price"]), old_price=data.get("old_price"),
            category_id=data.get("category_id"),
            texture=data.get("texture", ""), braid_size=data.get("braid_size", ""),
            material=data.get("material", ""), cap_type=data.get("cap_type", ""),
            color=data.get("color", ""), stock=int(data.get("stock", 0)),
            is_new=data.get("is_new", False), is_bestseller=data.get("is_bestseller", False),
            collection=data.get("collection", ""),
            images=json.dumps(data.get("images", [])),
            lengths=json.dumps(data.get("lengths", [])),
            colors=json.dumps(data.get("colors", [])),
        )
        db.session.add(p)
        db.session.commit()
        return jsonify(p.to_dict(full=True)), 201

    @app.route("/api/admin/products/<int:pid>", methods=["PATCH"])
    @admin_required
    def admin_update_product(pid):
        import json
        p = Product.query.get_or_404(pid)
        data = request.get_json() or {}
        for field in ("name_fr", "name_en", "description_fr", "description_en",
                      "texture", "braid_size", "material", "cap_type", "color", "collection"):
            if field in data:
                setattr(p, field, data[field])
        for intf in ("price", "stock"):
            if intf in data:
                setattr(p, intf, int(data[intf]))
        if "old_price" in data:
            p.old_price = data["old_price"]
        for boolf in ("is_new", "is_bestseller", "is_active"):
            if boolf in data:
                setattr(p, boolf, bool(data[boolf]))
        for jsonf in ("images", "lengths", "colors"):
            if jsonf in data:
                setattr(p, jsonf, json.dumps(data[jsonf]))
        db.session.commit()
        return jsonify(p.to_dict(full=True))

    @app.route("/api/admin/products/<int:pid>", methods=["DELETE"])
    @admin_required
    def admin_delete_product(pid):
        p = Product.query.get_or_404(pid)
        p.is_active = False  # désactivation plutôt que suppression
        db.session.commit()
        return jsonify({"success": True})

    # --- Modération des avis ---
    @app.route("/api/admin/reviews")
    @admin_required
    def admin_reviews():
        reviews = Review.query.order_by(Review.created_at.desc()).all()
        out = []
        for r in reviews:
            d = r.to_dict()
            d["product_name"] = r.product.name_fr if r.product else "—"
            d["product_slug"] = r.product.slug if r.product else ""
            out.append(d)
        return jsonify(out)

    @app.route("/api/admin/reviews/<int:rid>", methods=["DELETE"])
    @admin_required
    def admin_delete_review(rid):
        r = Review.query.get_or_404(rid)
        product = r.product
        db.session.delete(r)
        db.session.flush()
        if product:  # recalcule la note moyenne
            remaining = product.reviews
            product.reviews_count = len(remaining)
            product.rating = round(sum(x.rating for x in remaining) / len(remaining), 1) if remaining else 5.0
        db.session.commit()
        return jsonify({"success": True})

    # --- Messages de contact ---
    @app.route("/api/admin/messages")
    @admin_required
    def admin_messages():
        msgs = ContactMessage.query.order_by(ContactMessage.created_at.desc()).all()
        return jsonify([m.to_dict() for m in msgs])

    @app.route("/api/admin/subscribers")
    @admin_required
    def admin_subscribers():
        subs = Subscriber.query.order_by(Subscriber.created_at.desc()).all()
        return jsonify([s.to_dict() for s in subs])

    @app.route("/api/health")
    def health():
        return jsonify({"status": "ok", "brand": "AfriDoll"})

    # Crée les tables au démarrage et remplit le catalogue si la base est vide
    # (utile en production : pas besoin d'accès au terminal pour lancer seed.py).
    with app.app_context():
        db.create_all()
        try:
            from seed import seed_if_empty
            seed_if_empty()
        except Exception as e:
            print(f"[startup] seed_if_empty ignoré : {e}")

    return app


app = create_app()

if __name__ == "__main__":
    # Serveur de développement local uniquement.
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "true").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)