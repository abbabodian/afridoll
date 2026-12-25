"""
Peuplement de la base de données AfriDoll.
Crée : catégories, produits (d'après les photos fournies), avis, code promo, admin.

- En local  : `python seed.py` réinitialise entièrement la base puis la remplit.
- En ligne  : `seed_if_empty()` est appelé au démarrage et remplit la base
              seulement si elle est vide (aucun produit). Pratique sur un
              hébergement sans accès au terminal.
"""
import json
from werkzeug.security import generate_password_hash

from config import Config
from models import db, Category, Product, Review, PromoCode, Admin


def _seed_data():
    """Insère le catalogue. Suppose que les tables existent et qu'un contexte
    d'application est actif. N'efface rien."""
    # ---------------- Catégories ---------------- #
    tressees = Category(
        slug="tressees",
        name_fr="Perruques tressées",
        name_en="Braided wigs",
        description_fr="La catégorie phare d'AfriDoll : knotless braids, box braids, "
                       "twists, cornrows et autres styles tressés africains.",
        description_en="AfriDoll's flagship category: knotless braids, box braids, "
                       "twists, cornrows and other African braided styles.",
        image="/images/knotless-classic.jpg",
    )
    afro = Category(
        slug="afro",
        name_fr="Perruques afro & textures naturelles",
        name_en="Afro & natural textures",
        description_fr="Volumes afro, boucles et textures naturelles pour un look "
                       "authentique et plein de caractère.",
        description_en="Afro volumes, curls and natural textures for an authentic, "
                       "characterful look.",
        image="/images/boho-curls-bob.jpg",
    )
    db.session.add_all([tressees, afro])
    db.session.flush()

    # ---------------- Produits ---------------- #
    products = [
        dict(
            slug="knotless-braids-classic",
            name_fr="Knotless Braids Classic", name_en="Knotless Braids Classic",
            description_fr="Des knotless braids longues et fluides, montées sur lace frontal "
                           "pour une racine naturelle et invisible. Légères, élégantes et "
                           "confortables, elles se portent au quotidien comme pour les grandes occasions.",
            description_en="Long, flowing knotless braids on a lace frontal for a natural, "
                           "invisible hairline. Lightweight, elegant and comfortable, perfect "
                           "for everyday wear or special occasions.",
            price=45000, old_price=None, category_id=tressees.id,
            texture="Lisse", braid_size="Moyenne", material="Fibre premium anti-chaleur",
            cap_type="Lace frontal 13x4", color="Noir 1B", stock=8,
            is_new=True, is_bestseller=True, collection="Signature",
            images=["/images/knotless-classic.jpg", "/images/campaign-trio.jpg"],
            lengths=['18"', '22"', '26"', '30"', '36"'],
            colors=["Noir 1B", "Brun 2", "Caramel 30"],
            rating=5.0, reviews_count=2,
        ),
        dict(
            slug="knotless-braids-ombre-caramel",
            name_fr="Knotless Braids Ombré Caramel", name_en="Ombré Caramel Knotless Braids",
            description_fr="Un dégradé chaud du noir au caramel qui illumine le teint. "
                           "Finition soignée, lace frontal transparent et longueur généreuse "
                           "pour un effet « longueur taille » spectaculaire.",
            description_en="A warm black-to-caramel ombré that lights up the complexion. "
                           "Clean finish, transparent lace frontal and generous length for a "
                           "striking waist-length effect.",
            price=52000, old_price=60000, category_id=tressees.id,
            texture="Lisse", braid_size="Moyenne", material="Fibre premium anti-chaleur",
            cap_type="Lace frontal 13x4", color="Ombré Caramel 30", stock=5,
            is_new=True, is_bestseller=False, collection="Signature",
            images=["/images/knotless-ombre.jpg"],
            lengths=['22"', '26"', '30"', '36"'],
            colors=["Ombré Caramel 30", "Ombré Brun 4"],
            rating=4.8, reviews_count=1,
        ),
        dict(
            slug="goddess-braids-wavy-ombre",
            name_fr="Goddess Braids Wavy Ombré", name_en="Wavy Ombré Goddess Braids",
            description_fr="Des goddess braids sublimées par des mèches bouclées ondulées "
                           "et un dégradé caramel lumineux. Un style bohème, romantique et "
                           "ultra-féminin, monté sur lace frontal.",
            description_en="Goddess braids elevated with wavy curly strands and a luminous "
                           "caramel ombré. A bohemian, romantic and ultra-feminine style on "
                           "a lace frontal.",
            price=58000, old_price=None, category_id=tressees.id,
            texture="Ondulée", braid_size="Moyenne", material="Fibre premium + boucles",
            cap_type="Lace frontal 13x4", color="Ombré Caramel", stock=6,
            is_new=True, is_bestseller=True, collection="Bohème",
            images=["/images/goddess-wavy.jpg"],
            lengths=['26"', '30"', '36"'],
            colors=["Ombré Caramel", "Ombré Brun"],
            rating=5.0, reviews_count=1,
        ),
        dict(
            slug="cornrows-feed-in",
            name_fr="Cornrows Feed-in", name_en="Feed-in Cornrows",
            description_fr="Des cornrows plaquées et nettes, aux tracés précis, pour un look "
                           "sobre et graphique. Parfaites en style de tous les jours, "
                           "faciles à vivre et confortables.",
            description_en="Sleek, neat feed-in cornrows with precise parting for a clean, "
                           "graphic look. Perfect as an everyday style, easy to wear and comfortable.",
            price=40000, old_price=None, category_id=tressees.id,
            texture="Lisse", braid_size="Fine", material="Fibre premium anti-chaleur",
            cap_type="Lace frontal", color="Noir 1B", stock=7,
            is_new=False, is_bestseller=True, collection="Signature",
            images=["/images/cornrows-feedin.jpg"],
            lengths=['22"', '26"', '30"'],
            colors=["Noir 1B", "Brun 2"],
            rating=4.9, reviews_count=1,
        ),
        dict(
            slug="copper-knotless",
            name_fr="Copper Knotless", name_en="Copper Knotless",
            description_fr="Une couleur cuivre intense et audacieuse pour celles qui aiment "
                           "se démarquer. Knotless braits longues, lumineuses et riches en reflets.",
            description_en="An intense, bold copper colour for those who love to stand out. "
                           "Long, luminous knotless braids rich in highlights.",
            price=50000, old_price=None, category_id=tressees.id,
            texture="Lisse", braid_size="Moyenne", material="Fibre premium anti-chaleur",
            cap_type="Lace frontal 13x4", color="Cuivre 350", stock=4,
            is_new=False, is_bestseller=False, collection="Couleurs",
            images=["/images/copper-knotless.jpg"],
            lengths=['22"', '26"', '30"'],
            colors=["Cuivre 350", "Rouge 99J"],
            rating=4.7, reviews_count=0,
        ),
        dict(
            slug="boho-curls-bob",
            name_fr="Boho Curls Bob", name_en="Boho Curls Bob",
            description_fr="Un carré bohème mêlant fines tresses et boucles naturelles pour "
                           "un volume aérien et texturé. Léger, moderne et plein de peps.",
            description_en="A bohemian bob mixing fine braids and natural curls for airy, "
                           "textured volume. Light, modern and full of character.",
            price=38000, old_price=None, category_id=afro.id,
            texture="Bouclée", braid_size="Fine", material="Fibre bouclée premium",
            cap_type="Lace frontal", color="Noir 1B", stock=9,
            is_new=True, is_bestseller=True, collection="Bohème",
            images=["/images/boho-curls-bob.jpg", "/images/boho-curls-natural.jpg"],
            lengths=['12"', '14"', '16"'],
            colors=["Noir 1B", "Brun 2"],
            rating=5.0, reviews_count=2,
        ),
        dict(
            slug="boho-curls-natural",
            name_fr="Boho Curls Naturel", name_en="Natural Boho Curls",
            description_fr="La version la plus naturelle du carré bohème : boucles souples, "
                           "effet « cheveux vrais » et racine réaliste. Idéal pour un look doux au quotidien.",
            description_en="The most natural version of the boho bob: soft curls, a true-hair "
                           "effect and a realistic hairline. Ideal for a soft everyday look.",
            price=36000, old_price=None, category_id=afro.id,
            texture="Bouclée", braid_size="Fine", material="Fibre bouclée premium",
            cap_type="Lace frontal", color="Noir 1B", stock=6,
            is_new=False, is_bestseller=False, collection="Naturel",
            images=["/images/boho-curls-natural.jpg", "/images/boho-curls-bob.jpg"],
            lengths=['12"', '14"', '16"'],
            colors=["Noir 1B"],
            rating=4.9, reviews_count=0,
        ),
        dict(
            slug="burgundy-curly-bob",
            name_fr="Burgundy Curly Bob", name_en="Burgundy Curly Bob",
            description_fr="Un carré bouclé au dégradé bordeaux profond, chaleureux et "
                           "élégant. Des boucles pleines de vie et une couleur signature "
                           "qui ne passe pas inaperçue.",
            description_en="A curly bob in a deep, warm burgundy ombré. Lively curls and a "
                           "signature colour that never goes unnoticed.",
            price=42000, old_price=48000, category_id=afro.id,
            texture="Bouclée", braid_size="—", material="Fibre bouclée premium",
            cap_type="Lace frontal", color="Ombré Bordeaux 99J", stock=5,
            is_new=True, is_bestseller=True, collection="Couleurs",
            images=["/images/burgundy-curly-bob.jpg"],
            lengths=['12"', '14"', '16"'],
            colors=["Ombré Bordeaux 99J", "Rouge 99J"],
            rating=5.0, reviews_count=1,
        ),
    ]

    created = []
    for pd in products:
        pd = dict(pd)
        pd["images"] = json.dumps(pd["images"])
        pd["lengths"] = json.dumps(pd["lengths"])
        pd["colors"] = json.dumps(pd["colors"])
        p = Product(**pd)
        db.session.add(p)
        created.append(p)
    db.session.flush()

    # ---------------- Avis ---------------- #
    reviews = [
        (created[0], "Awa D.", 5, "Qualité incroyable, on dirait de vrais cheveux ! Livraison rapide à Dakar."),
        (created[0], "Fatou S.", 5, "Très légère et confortable, je la porte tous les jours. Je recommande."),
        (created[1], "Mariama B.", 5, "La couleur caramel est juste parfaite, encore plus belle en vrai."),
        (created[2], "Aïssatou N.", 5, "Les boucles sont magnifiques, j'ai reçu plein de compliments !"),
        (created[3], "Khady F.", 5, "Tracés très nets, exactement comme sur la photo."),
        (created[5], "Ndeye T.", 5, "Le carré bohème est trop stylé, parfait pour le travail."),
        (created[5], "Sophie M.", 5, "Super léger et naturel, exactement ce que je cherchais."),
        (created[7], "Rokhaya L.", 5, "Le bordeaux est sublime, la matière est top qualité."),
    ]
    for prod, author, rating, comment in reviews:
        db.session.add(Review(product_id=prod.id, author=author, rating=rating, comment=comment))

    # ---------------- Code promo ---------------- #
    db.session.add(PromoCode(code="WELCOME10", percent=10, active=True))
    db.session.add(PromoCode(code="AFRIDOLL15", percent=15, active=True))

    # ---------------- Admin ---------------- #
    if not Admin.query.filter_by(email=Config.ADMIN_EMAIL).first():
        db.session.add(Admin(
            email=Config.ADMIN_EMAIL,
            password_hash=generate_password_hash(Config.ADMIN_PASSWORD),
        ))

    db.session.commit()


def seed_if_empty():
    """Remplit la base seulement si elle ne contient aucun produit (prod/online)."""
    try:
        if Product.query.first() is None:
            _seed_data()
            print("✅ Base remplie automatiquement (catalogue AfriDoll).")
    except Exception as e:
        print(f"[seed_if_empty] ignoré : {e}")


def run():
    """Réinitialise complètement la base puis la remplit (usage local)."""
    from app import app  # import local pour éviter un import circulaire
    with app.app_context():
        db.drop_all()
        db.create_all()
        _seed_data()
        print("✅ Base de données peuplée avec succès.")
        print(f"   Catégories : {Category.query.count()}")
        print(f"   Produits   : {Product.query.count()}")
        print(f"   Avis       : {Review.query.count()}")
        print(f"   Admin      : {Config.ADMIN_EMAIL} / {Config.ADMIN_PASSWORD}")


if __name__ == "__main__":
    run()