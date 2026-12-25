# 💇🏾‍♀️ AfriDoll — Boutique e-commerce (React + Flask)

> **Afro beauty. Your way.**
> Boutique en ligne pour perruques tressées africaines & afro/naturel, livraison Sénégal + international.

Projet complet développé d'après le cahier des charges AfriDoll : catalogue, panier, commande, paiement, suivi, espace admin, le tout **bilingue FR/EN** et au design premium (palette, typographies et univers de la marque).

---

## 📞 Coordonnées de la marque (déjà intégrées au site)

| | |
|---|---|
| **Téléphone / WhatsApp** | +221 78 214 26 10 |
| **E-mail** | Afridollhair@gmail.com |

---

## 🧩 Stack technique

| Côté | Technologie |
|---|---|
| **Frontend** | React 18 + Vite + React Router |
| **Backend** | Flask + SQLAlchemy (API REST) |
| **Base de données** | SQLite (zéro config, un simple fichier) |
| **Authentification admin** | JWT (JSON Web Token) |
| **Design** | CSS maison (palette du cahier des charges, Fraunces + Jost) |

---

## 📁 Structure du projet

```
afridoll/
├── backend/                  # API Flask
│   ├── app.py                # Toutes les routes de l'API
│   ├── models.py             # Modèles de données (produits, commandes…)
│   ├── config.py             # Configuration + coordonnées + zones de livraison
│   ├── seed.py               # Remplit la base avec les produits (vos photos)
│   ├── requirements.txt
│   ├── .env.example          # Modèle de configuration
│   └── static/images/        # Photos des produits + logo
│
├── frontend/                 # Site React
│   └── src/
│       ├── pages/            # Accueil, Boutique, Fiche produit, Panier…
│       ├── components/       # Navbar, Footer, ProductCard, Panier…
│       ├── context/          # Panier + langue
│       ├── i18n.js           # Traductions FR/EN
│       └── index.css         # Design system complet
│
├── start-backend.sh / .bat   # Lancer l'API en 1 clic
└── start-frontend.sh / .bat  # Lancer le site en 1 clic
```

---

## 🚀 Démarrage rapide

Il faut **deux terminaux** : un pour le backend, un pour le frontend.

### ✅ Prérequis
- **Python 3.9+** → https://python.org
- **Node.js 18+** → https://nodejs.org

### 1️⃣ Backend (API) — terminal 1

```bash
cd backend
python -m venv venv
# Windows :  venv\Scripts\activate
# Mac/Linux : source venv/bin/activate
pip install -r requirements.txt
python seed.py        # remplit la base (à faire une seule fois)
python app.py         # démarre l'API surhttp://localhost:5000/api/health

### 2️⃣ Frontend (site) — terminal 2

```bash
cd frontend
npm install
npm run dev           # démarre le site sur http://localhost:5173
```

👉 Ouvrez ensuite **http://localhost:5173** dans votre navigateur.

> 💡 **Encore plus simple :** double-cliquez sur `start-backend.bat` puis `start-frontend.bat` (Windows), ou lancez `./start-backend.sh` et `./start-frontend.sh` (Mac/Linux).

---

## 🔐 Espace administrateur

Accès : **http://localhost:5173/admin**

| Champ | Valeur par défaut |
|---|---|
| E-mail | `Afridollhair@gmail.com` |
| Mot de passe | `admin123` |

> ⚠️ **Changez ce mot de passe** dans `backend/.env` (voir `.env.example`) avant toute mise en ligne.

Le tableau de bord permet de :
- 📊 voir le **chiffre d'affaires**, le nombre de commandes, les messages
- 📦 **gérer les commandes** et changer leur statut (en attente → confirmée → expédiée → livrée), avec le statut de paiement
- 🛍️ **back-office produits** : créer, modifier, supprimer un produit, gérer le stock, les variantes (longueurs/couleurs), **uploader des photos** et afficher/masquer un modèle — le tout **sans toucher au code**
- ⭐ **modérer les avis** clients (voir / supprimer) ; la note moyenne se recalcule automatiquement
- ⚠️ repérer les **produits en stock faible**
- 💬 consulter les **messages de contact**

---

## ✨ Fonctionnalités (cahier des charges)

- ✅ **Catalogue** filtrable (catégorie, texture, couleur, disponibilité) + recherche + tri
- ✅ **2 univers** : Perruques tressées (phare) & Afro/textures naturelles
- ✅ **Fiche produit** : galerie, variantes (longueur, couleur), stock, avis clients
- ✅ **Panier** persistant + **code promo** (`WELCOME10` = -10 %, `AFRIDOLL15` = -15 %)
- ✅ **Commande** avec frais de livraison par zone (Dakar, Sénégal, Afrique, International)
- ✅ **Paiement** : à la livraison, Wave/Orange Money, virement (carte à activer après vérif.)
- ✅ **E-mails** automatiques de confirmation (client + admin)
- ✅ **Suivi de commande** par référence, avec timeline visuelle
- ✅ **Pages** : Accueil, Collections, Notre histoire, Livraison & retours, FAQ, Contact, mentions légales
- ✅ **Bilingue FR/EN** (bascule dans le menu)
- ✅ **100 % responsive** (mobile, tablette, ordinateur)
- ✅ **Bouton WhatsApp flottant**

---

## 💳 Paiement en ligne (PayDunya)

La boutique intègre **PayDunya**, qui regroupe **Wave, Orange Money et carte bancaire** — adapté au Sénégal.

### 🧪 Mode démo (activé par défaut)
Sans configuration, le site fonctionne en **mode démo** : au moment de payer, le client est redirigé vers une page de paiement simulée (aucun argent n'est débité). Un bouton **« Payer »** confirme la commande, un bouton **« Annuler »** la marque comme échouée. Idéal pour tester **tout le parcours** immédiatement.

### 🔑 Activer le vrai paiement
1. Créez un compte sur **paydunya.com** et récupérez vos clés (Master Key, Private Key, Token, Public Key).
2. Renseignez-les dans `backend/.env` (voir `.env.example`).
3. Laissez `PAYDUNYA_MODE=test` pour faire un **paiement test en sandbox**, puis passez à `live` une fois tout validé.

Dès que les clés sont présentes, le site bascule **automatiquement** du mode démo vers le vrai paiement PayDunya. Le statut de paiement de chaque commande (**non payé / en attente / payé / échoué**) apparaît dans le tableau de bord admin.

> ⚠️ **Rappel du cahier des charges :** confirmez par écrit avec PayDunya l'éligibilité de votre entreprise, les frais et délais de versement, puis réalisez un **paiement test réel** avant d'ouvrir les ventes.

---

## 🎨 Identité visuelle appliquée

| Couleur | Code | Rôle |
|---|---|---|
| Noir profond | `#171313` | Texte & contraste |
| Brun cacao | `#5B362B` | Couleur identitaire |
| Crème chaud | `#F5E9DF` | Fonds |
| Terracotta doux | `#C9826D` | Accents |
| Or champagne | `#B58B52` | Touches premium |

**Typographies :** Fraunces (titres éditoriaux) + Jost (texte).

---

## 🛠️ Personnaliser

| Je veux… | Fichier à modifier |
|---|---|
| Changer les produits / prix / stock | `backend/seed.py` puis relancer `python seed.py`, **ou** via l'espace admin |
| Changer les coordonnées / zones de livraison | `backend/config.py` |
| Changer les textes / traductions | `frontend/src/i18n.js` |
| Changer les couleurs | `frontend/src/index.css` (section `:root`) |
| Remplacer les photos | `backend/static/images/` (gardez les mêmes noms) |

> 📸 **Conseil (cahier des charges) :** pour chaque modèle, ajoutez des photos **face, profil, dos, détail de texture et photo portée**. Les images actuelles viennent de vos visuels fournis.

---

## ⚠️ Avant la mise en ligne (rappel du cahier des charges)

1. **Paiement** : confirmez avec votre prestataire l'éligibilité d'une entreprise sénégalaise, les cartes/devises acceptées, les frais et délais — puis faites un **paiement test** avant d'activer la carte.
2. **Livraison** : démarrez avec un **nombre limité de destinations** réellement maîtrisées.
3. **Mentions légales** : les pages Confidentialité et CGV sont des bases à faire valider.
4. **Sécurité** : changez `ADMIN_PASSWORD` et `SECRET_KEY` dans `.env`.
5. **Photos & prix** : confirmez les modèles, prix et caractéristiques exacts.

---

## 📦 Déploiement en ligne

Le projet est **prêt à déployer** (Gunicorn + PostgreSQL inclus) :
- **Frontend** → **Vercel** (fichier `vercel.json` fourni)
- **Backend** → **Render** + PostgreSQL (fichier `render.yaml` fourni)

👉 **Guide pas-à-pas complet dans `DEPLOIEMENT.md`** (GitHub → Render → Vercel, en ~30 min).

---

**AfriDoll** — *Afro braids. Natural beauty. Your style.* 👑
