"""
Passerelle de paiement AfriDoll.

Deux modes (choisis automatiquement selon la config) :
  • "demo"     → aucun argent réel, parcours de paiement simulé (par défaut).
  • "paydunya" → vrai paiement PayDunya (Wave, Orange Money, carte) dès que
                 les clés sont renseignées dans .env.

Documentation PayDunya : https://paydunya.com/developers
"""
import json
import secrets
import urllib.request
import urllib.error


# URLs de l'API PayDunya (sandbox = test, sans argent réel)
PAYDUNYA_BASE = {
    "test": "https://app.paydunya.com/sandbox-api/v1",
    "live": "https://app.paydunya.com/api/v1",
}


def _headers(cfg):
    return {
        "Content-Type": "application/json",
        "PAYDUNYA-MASTER-KEY": cfg["PAYDUNYA_MASTER_KEY"],
        "PAYDUNYA-PRIVATE-KEY": cfg["PAYDUNYA_PRIVATE_KEY"],
        "PAYDUNYA-TOKEN": cfg["PAYDUNYA_TOKEN"],
    }


def _post(url, headers, payload):
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode("utf-8"))


def _get(url, headers):
    req = urllib.request.Request(url, headers=headers, method="GET")
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode("utf-8"))


def create_payment(order, cfg):
    """
    Initialise un paiement pour une commande.
    Retourne : {"mode", "checkout_url", "token"}.
    """
    mode = cfg["PAYMENT_MODE"]

    # ---------------- MODE DÉMO ---------------- #
    if mode == "demo":
        token = "demo_" + secrets.token_hex(10)
        return {
            "mode": "demo",
            "token": token,
            # page de paiement simulée servie par Flask
            "checkout_url": f"{cfg['API_URL']}/pay/demo/{token}?ref={order.reference}",
        }

    # ---------------- MODE PAYDUNYA ---------------- #
    base = PAYDUNYA_BASE[cfg.get("PAYDUNYA_MODE", "test")]
    items = {}
    for idx, it in enumerate(order.items):
        items[f"item_{idx}"] = {
            "name": it.product_name,
            "quantity": it.quantity,
            "unit_price": str(it.unit_price),
            "total_price": str(it.unit_price * it.quantity),
            "description": f"{it.length} {it.color}".strip(),
        }

    payload = {
        "invoice": {
            "items": items,
            "total_amount": order.total,
            "description": f"Commande AfriDoll {order.reference}",
        },
        "store": {
            "name": cfg["BRAND_NAME"],
            "tagline": "Afro beauty. Your way.",
            "phone": cfg["BRAND_PHONE"],
            "website_url": cfg["SITE_URL"],
        },
        "actions": {
            "cancel_url": f"{cfg['SITE_URL']}/paiement/retour?ref={order.reference}&status=cancel",
            "return_url": f"{cfg['SITE_URL']}/paiement/retour?ref={order.reference}",
            "callback_url": f"{cfg['API_URL']}/api/payments/paydunya/callback",
        },
        "custom_data": {"order_reference": order.reference},
    }

    try:
        res = _post(f"{base}/checkout-invoice/create", _headers(cfg), payload)
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError) as e:
        return {"mode": "paydunya", "error": f"Connexion à PayDunya impossible : {e}"}

    if str(res.get("response_code")) == "00":
        return {
            "mode": "paydunya",
            "token": res.get("token"),
            "checkout_url": res.get("response_text"),  # URL de paiement PayDunya
        }
    return {"mode": "paydunya", "error": res.get("response_text", "Échec de création du paiement")}


def confirm_payment(order, cfg):
    """
    Vérifie le statut d'un paiement. Retourne "payé", "en attente" ou "échoué".
    En mode démo, le statut est mis à jour directement par la page simulée,
    donc on renvoie simplement l'état actuel de la commande.
    """
    if cfg["PAYMENT_MODE"] == "demo":
        return order.payment_status

    if not order.payment_token:
        return "non payé"

    base = PAYDUNYA_BASE[cfg.get("PAYDUNYA_MODE", "test")]
    try:
        res = _get(f"{base}/checkout-invoice/confirm/{order.payment_token}", _headers(cfg))
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError):
        return order.payment_status

    status = res.get("status")
    if status == "completed":
        return "payé"
    if status == "cancelled" or status == "failed":
        return "échoué"
    return "en attente"
