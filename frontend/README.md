# beninLocal : le front

React 19 + TypeScript + Vite, react-router, TanStack Query.

## Lancer

```bash
npm install
npm run dev        # http://localhost:5173
```

## Le mode maquette

Par défaut (`.env.development`), `VITE_USE_MOCKS=true` : le front utilise une fausse API, dans le navigateur ([src/mocks/](src/mocks/)). Elle applique les mêmes règles que le cahier des charges, et ses données restent dans le `localStorage` du navigateur.

- Connexion : n'importe quel numéro béninois (`01` + 8 chiffres), code `1234`.
- Le numéro `0100000000` ouvre l'espace admin.
- Pour repartir des données de départ : dans la console du navigateur, `localStorage.clear()`.

## Brancher le vrai backend

1. Crée `.env.development.local` avec `VITE_USE_MOCKS=false`.
2. Lance MarketService : en local sur `http://localhost:5080`, ou par Aspire, qui donne lui-même l'adresse au front.
3. `npm run dev` : les appels `/api/...` passent par le proxy de Vite.

## Organisation

Rangé par sujet métier, comme le backend :

```
src/
├── api/            ← le contrat avec MarketService (types, routes, client HTTP)
├── mocks/          ← la fausse API
├── app/            ← routes, mise en page
├── shared/         ← formats, libellés, petits composants
└── features/
    ├── catalog/    ← accueil, catalogue, fiche produit
    ├── producers/  ← producteurs
    ├── lots/       ← page de traçabilité (QR code)
    ├── cart/       ← panier
    ├── orders/     ← commande, paiement, suivi
    ├── auth/       ← connexion
    └── admin/      ← tableau de bord, produits, producteurs, lots, commandes, zones
```

**Règle** : une page n'appelle jamais `fetch` directement. Elle passe par `api.*` ([src/api/endpoints.ts](src/api/endpoints.ts)).
