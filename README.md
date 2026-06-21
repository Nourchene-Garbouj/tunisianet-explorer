# Tunisianet Explorer

Application web qui permet de rechercher et lister les produits du site
[tunisianet.com.tn](https://www.tunisianet.com.tn), avec une page d'accueil
(recherche + catégories) et une page de détail produit.

- **Backend** : Go + Echo + Colly (scraping)
- **Frontend** : Next.js 14 (App Router) + TypeScript + Tailwind CSS

---

## 1. Pré-requis

- [Go](https://go.dev/dl/) >= 1.21
- [Node.js](https://nodejs.org/) >= 18 (recommandé : 20 LTS)
- npm (fourni avec Node.js)

Vérifiez vos versions :

```bash
go version
node -v
npm -v
```

---

## 2. Lancer le backend (Go + Echo)

```bash
cd backend
go mod tidy
go run main.go
```

Le serveur démarre sur **http://localhost:8080**.

Vérifiez qu'il fonctionne :

```bash
curl http://localhost:8080/health
# {"status":"ok"}

curl "http://localhost:8080/api/categories"

curl "http://localhost:8080/api/search?q=laptop"
```

### Routes disponibles

| Méthode | Route | Description |
|---|---|---|
| GET | `/health` | Vérifie que le serveur tourne |
| GET | `/api/categories` | Liste les catégories du cahier des charges |
| GET | `/api/search?q=...&cat=...&page=1` | Recherche des produits sur Tunisianet |
| GET | `/api/product?url=...` | Détails d'un produit (URL complète Tunisianet) |

---

## 3. Lancer le frontend (Next.js)

Dans un **second terminal** :

```bash
cd frontend
npm install
npm run dev
```

Le site est accessible sur **http://localhost:3000**.

Le fichier `.env.local` contient déjà :

```
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

Si votre backend tourne sur un autre port/hôte, modifiez cette valeur.

---

## 4. Utilisation

1. Ouvrez **http://localhost:3000**
2. Tapez un mot-clé dans la barre de recherche (ex: `laptop`, `iphone`, `four`)
   et/ou cliquez sur une catégorie/sous-catégorie à gauche
3. Cliquez sur "Rechercher" — les produits scrapés depuis Tunisianet
   s'affichent en grille
4. Cliquez sur une carte produit pour voir sa page de détail
   (description, images, caractéristiques techniques, prix, lien vers la
   fiche originale)

---

## 5. Structure du projet

```
tunisianet-app/
├── backend/
│   ├── main.go                 # point d'entrée Echo
│   ├── go.mod
│   ├── models/
│   │   └── product.go          # structs Product, Category, SearchResult...
│   ├── scraper/
│   │   └── scraper.go          # logique Colly + cache mémoire
│   ├── handlers/
│   │   └── handlers.go         # handlers HTTP Echo
│   └── routes/
│       └── routes.go           # déclaration des routes
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx
    │   │   ├── page.tsx           # page d'accueil (recherche + catégories + résultats)
    │   │   ├── globals.css
    │   │   └── product/
    │   │       └── page.tsx       # page de détail produit
    │   ├── components/
    │   │   ├── SearchBar.tsx
    │   │   ├── CategorySidebar.tsx
    │   │   └── ProductCard.tsx
    │   └── lib/
    │       └── api.ts             # appels fetch vers le backend
    ├── public/
    │   └── placeholder.svg
    ├── package.json
    ├── tailwind.config.js         # palette bleu / vert / violet
    └── .env.local
```

---

## 6. Notes importantes

- **Cache** : le backend garde les résultats de recherche en cache mémoire
  pendant 10 minutes et les pages produit pendant 30 minutes, pour éviter de
  re-scraper inutilement Tunisianet à chaque requête.
- **Sélecteurs CSS** : le site Tunisianet utilise PrestaShop. Si la structure
  HTML du site change dans le futur (mise à jour du thème), il faudra ajuster
  les sélecteurs dans `backend/scraper/scraper.go` (fonctions `SearchProducts`
  et `GetProductDetail`).
- **CORS** : le backend autorise uniquement `http://localhost:3000` par
  défaut. Si vous déployez le frontend ailleurs, ajustez
  `middleware.CORSConfig` dans `backend/main.go`.
- **Respect du site cible** : un délai de 300ms et un parallélisme limité à 2
  sont appliqués entre les requêtes de scraping (`colly.LimitRule`), afin de
  rester raisonnable envers le serveur de Tunisianet.

---

## 7. Dépannage rapide

| Problème | Solution |
|---|---|
| `go: command not found` | Installez Go depuis https://go.dev/dl/ et ajoutez-le au PATH |
| Le frontend affiche "Erreur lors de la recherche" | Vérifiez que le backend tourne bien sur le port 8080 |
| Aucun produit ne s'affiche | Le site cible a peut-être changé sa structure HTML — vérifiez les sélecteurs dans `scraper.go`, ou testez avec un autre mot-clé |
| Erreur CORS dans la console navigateur | Vérifiez que `AllowOrigins` dans `backend/main.go` correspond à l'URL de votre frontend |
