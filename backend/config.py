"""
Configuration centrale de l'application AfriDoll.
Toutes les valeurs sensibles peuvent être surchargées via des variables
d'environnement (fichier .env) sans toucher au code.
"""
import os
from pathlib import Path
from dotenv import load_dotenv

# Dossier racine du backend
BASE_DIR = Path(__file__).resolve().parent

# Charge le fichier .env s'il existe
load_dotenv(BASE_DIR / ".env")


class Config:
    # --- Sécurité ---
    SECRET_KEY = os.getenv("SECRET_KEY", "change-me-afridoll-secret-key")
    JWT_EXP_HOURS = int(os.getenv("JWT_EXP_HOURS", "12"))

    # --- Base de données ---
    # En local : SQLite (aucune config). En production : PostgreSQL via DATABASE_URL.
    _db_url = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'afridoll.db'}")
    # Render/Heroku fournissent parfois "postgres://" que SQLAlchemy veut en "postgresql://"
    if _db_url.startswith("postgres://"):
        _db_url = _db_url.replace("postgres://", "postgresql://", 1)
    SQLALCHEMY_DATABASE_URI = _db_url
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # --- Compte administrateur par défaut (créé au seed) ---
    ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "Afridollhair@gmail.com")
    ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin123")  # À CHANGER en production

    # --- Coordonnées de la marque (affichées sur le site) ---
    BRAND_NAME = "AfriDoll"
    BRAND_PHONE = "+221 78 214 26 10"
    BRAND_WHATSAPP = "221782142610"  # format international sans "+" pour wa.me
    BRAND_EMAIL = "Afridollhair@gmail.com"
    BRAND_INSTAGRAM = "afridoll"

    # --- E-mail (simulé par défaut : les mails sont écrits dans la console) ---
    MAIL_ENABLED = os.getenv("MAIL_ENABLED", "false").lower() == "true"
    MAIL_SERVER = os.getenv("MAIL_SERVER", "smtp.gmail.com")
    MAIL_PORT = int(os.getenv("MAIL_PORT", "587"))
    MAIL_USERNAME = os.getenv("MAIL_USERNAME", "")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD", "")

    # --- Devise ---
    CURRENCY = "FCFA"
    CURRENCY_CODE = "XOF"

    # --- URL publique du site (pour les redirections de paiement) ---
    SITE_URL = os.getenv("SITE_URL", "http://localhost:5173")
    API_URL = os.getenv("API_URL", "http://localhost:5000")

    # --- Paiement : PayDunya (Wave, Orange Money, carte) ---
    # Laissez les clés vides pour utiliser le MODE DÉMO (parcours simulé, sans argent réel).
    # Renseignez vos clés PayDunya pour activer le vrai paiement.
    PAYDUNYA_MASTER_KEY = os.getenv("PAYDUNYA_MASTER_KEY", "")
    PAYDUNYA_PRIVATE_KEY = os.getenv("PAYDUNYA_PRIVATE_KEY", "")
    PAYDUNYA_TOKEN = os.getenv("PAYDUNYA_TOKEN", "")
    PAYDUNYA_PUBLIC_KEY = os.getenv("PAYDUNYA_PUBLIC_KEY", "")
    PAYDUNYA_MODE = os.getenv("PAYDUNYA_MODE", "test")  # "test" (sandbox) ou "live"

    # 'paydunya' si les clés sont configurées, sinon 'demo' (parcours simulé)
    PAYMENT_MODE = "paydunya" if (
        os.getenv("PAYDUNYA_MASTER_KEY") and os.getenv("PAYDUNYA_PRIVATE_KEY") and os.getenv("PAYDUNYA_TOKEN")
    ) else "demo"

    # --- Frais de livraison par zone (en FCFA) ---
    SHIPPING_ZONES = {
        "dakar": {"label_fr": "Dakar", "label_en": "Dakar", "fee": 2000, "days": "1-2 jours"},
        "senegal": {"label_fr": "Sénégal (régions)", "label_en": "Senegal (regions)", "fee": 4000, "days": "2-4 jours"},
        "afrique": {"label_fr": "Afrique de l'Ouest", "label_en": "West Africa", "fee": 15000, "days": "5-9 jours"},
        "international": {"label_fr": "International", "label_en": "International", "fee": 30000, "days": "7-15 jours"},
    }
