# 🚀 Déployer AfriDoll en ligne (Render + Vercel)

Ce guide met ta boutique en ligne **gratuitement** :
- **Backend (API Flask)** → **Render** + base **PostgreSQL**
- **Frontend (React)** → **Vercel**

⏱️ Compter ~30 minutes la première fois.

---

## 📦 Étape 0 — Mettre le code sur GitHub

Render et Vercel déploient à partir d'un dépôt GitHub.

```bash
# À la racine du projet (dossier afridoll)
git init
git add .
git commit -m "AfriDoll - boutique e-commerce"
```

Crée un dépôt vide sur **github.com** (ex. `afridoll`), puis :

```bash
git remote add origin https://github.com/TON-COMPTE/afridoll.git
git branch -M main
git push -u origin main
```

> ✅ Le fichier `.gitignore` empêche déjà d'envoyer `.env`, `node_modules` et la base locale.

---

## 🖥️ Étape 1 — Déployer le backend sur Render

1. Va sur **https://render.com** → crée un compte (connecte-toi avec GitHub)
2. Clique **New +** → **Blueprint**
3. Sélectionne ton dépôt `afridoll` → Render détecte le fichier **`render.yaml`**
4. Clique **Apply** : Render crée **l'API** + la **base PostgreSQL** automatiquement
5. Dans les réglages du service `afridoll-api` → onglet **Environment**, renseigne :
   - `ADMIN_PASSWORD` → ton mot de passe admin
   - `API_URL` → l'URL de ton API (ex. `https://afridoll-api.onrender.com`)
   - `SITE_URL` → tu la rempliras après l'étape 2 (URL Vercel)
   - *(optionnel)* les 4 clés `PAYDUNYA_...` quand tu les auras

6. **Remplir la base avec les produits** (une seule fois) :
   - Dans Render, ouvre le service `afridoll-api` → onglet **Shell**
   - Tape : `python seed.py`
   - ⚠️ Ne relance **jamais** `seed.py` ensuite : il remet la base à zéro.

👉 Ton API est en ligne. Teste `https://afridoll-api.onrender.com/api/health`.

> 💤 **Note (offre gratuite Render)** : l'API « s'endort » après 15 min sans visite ; la première requête suivante prend ~30 s à réveiller. Normal sur le plan gratuit.

---

## 🌍 Étape 2 — Déployer le frontend sur Vercel

1. Va sur **https://vercel.com** → crée un compte (connecte-toi avec GitHub)
2. Clique **Add New → Project** → importe ton dépôt `afridoll`
3. Dans **Root Directory**, choisis le dossier **`frontend`**
4. Vercel détecte **Vite** tout seul (Build: `npm run build`, Output: `dist`)
5. Dans **Environment Variables**, ajoute :
   - `VITE_API_URL` = l'URL de ton API Render (ex. `https://afridoll-api.onrender.com`)
6. Clique **Deploy** 🎉

👉 Vercel te donne une URL type `https://afridoll.vercel.app`.

---

## 🔗 Étape 3 — Relier les deux

1. Copie l'URL Vercel de ton site
2. Retourne sur **Render** → service `afridoll-api` → **Environment** →
   mets `SITE_URL` = `https://afridoll.vercel.app` → **Save** (l'API redémarre)

C'est tout : le site (Vercel) parle à l'API (Render), et les retours de paiement reviennent au bon endroit. ✅

---

## ✅ Checklist finale

- [ ] `https://afridoll-api.onrender.com/api/health` répond `{"status":"ok"}`
- [ ] `python seed.py` lancé **une fois** dans le Shell Render
- [ ] Le site Vercel affiche les produits
- [ ] `VITE_API_URL` (Vercel) et `API_URL` + `SITE_URL` (Render) sont bien remplis
- [ ] `ADMIN_PASSWORD` changé (plus de `admin123`)
- [ ] Admin accessible sur `https://afridoll.vercel.app/admin`

---

## 🖼️ Important — Les photos uploadées depuis l'admin

Sur le plan **gratuit** de Render, le disque est **éphémère** : les photos que tu ajoutes via l'admin seraient **perdues au redémarrage** (les photos déjà dans le projet, elles, restent).

Deux solutions quand tu voudras vendre pour de vrai :
- Ajouter un **disque persistant** sur Render (payant, quelques $/mois), **ou**
- Brancher **Cloudinary** (stockage d'images gratuit) — je peux l'intégrer quand tu veux.

Pour une **vitrine de démonstration**, tu peux ignorer ce point au début.

---

## 💳 Passer au vrai paiement plus tard

Quand tu auras les clés PayDunya (ou une autre passerelle), ajoute-les dans
les variables d'environnement **Render**, passe `PAYDUNYA_MODE=live`, et
redémarre. Rien d'autre à changer dans le code.

---

**AfriDoll** — *Afro beauty. Your way.* 👑
