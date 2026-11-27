# Cahier des charges : beninLocal

> Marché en ligne de produits vivriers béninois : haricot, tapioca, gari, galette, maïs, farine…
> Document vivant : on le met à jour à chaque décision. Les points marqués **⚠️ À valider** attendent une réponse du porteur de projet.

---

## 1. La vision

**En une phrase** : acheter des produits du pays de qualité, dont on connaît l'origine, payés en Mobile Money ou par carte, livrés à Cotonou ou envoyés à la famille depuis l'étranger.

**Ce qui nous rend différents** :

| # | Idée | Pourquoi ça compte | Phase |
|---|---|---|---|
| D1 | **Traçabilité** : chaque lot a son producteur, son village, sa date, un QR code sur le sac | la confiance, et un prix justifié | v1 |
| D2 | **Diaspora** : payer en euros depuis l'étranger, la famille reçoit le panier au Bénin | une clientèle à fort pouvoir d'achat | v2 |
| D3 | **Achat groupé (tontine)** : plusieurs personnes partagent un sac au prix de gros | le prix bas, et le bouche-à-oreille | v2 |
| D4 | **Panier abonnement** : « mon panier du mois », livré automatiquement | un revenu régulier | v3 |
| D5 | **Commande par WhatsApp** | les clients y sont déjà | v3 |
| D6 | **Prix du jour** affiché et comparé au prix du marché | la transparence | v2 |

**⚠️ À valider** : les idées choisies pour la v1. Par défaut : D1 seulement, pour sortir vite.

---

## 2. Les utilisateurs

| Rôle | Qui | Ce qu'il fait |
|---|---|---|
| **Visiteur** | n'importe qui | parcourt le catalogue, voit l'origine d'un lot (QR code) |
| **Client** | particulier au Bénin | commande, paie, suit sa livraison |
| **Client diaspora** | Béninois à l'étranger | commande pour un proche au Bénin (v2) |
| **Admin** | le porteur de projet | gère produits, stock, lots, commandes, livraisons |
| **Producteur** | fournisseur | (v3, si marketplace) gère ses propres produits |

**⚠️ À valider** :
- les premiers clients : particuliers au Bénin, diaspora, revendeurs ou restaurants en gros ? Par défaut : **particuliers au Bénin**.
- vendeur unique ou marketplace multi-vendeurs ? Par défaut : **vendeur unique** (toi), avec les producteurs enregistrés pour la traçabilité. Le multi-vendeurs viendra plus tard si besoin.

---

## 3. Le périmètre de la v1 (MVP)

**Dans la v1** :
- catalogue de produits par catégorie, avec prix et stock ;
- fiche producteur et lots tracés (QR code) ;
- panier et commande ;
- paiement Mobile Money (MTN MoMo, Moov Money) ;
- livraison par zone, avec frais par zone ;
- compte client (inscription, connexion, historique) ;
- back-office admin.

**Hors v1** (pour ne pas se disperser) : diaspora, achat groupé, abonnement, WhatsApp, application mobile native, multi-vendeurs, multi-langue.

---

## 4. Les règles métier

- **Monnaie** : franc CFA (`XOF`), **sans décimales**. Les montants sont stockés en entier (`long`).
- **Unités de vente** : `Kilogram = 0`, `Bowl = 1` (le bol), `Bag25Kg = 2`, `Bag50Kg = 3`. Un produit peut avoir plusieurs formats, chacun avec son prix.
- **Stock** : décrémenté au paiement confirmé, pas à la création de la commande. Une commande non payée après **30 minutes** est annulée automatiquement.
- **Commande minimum** : ⚠️ À valider (par défaut : aucune).
- **Statuts d'une commande** :

```
Pending ──paiement confirmé──► Paid ──► Preparing ──► OutForDelivery ──► Delivered
   │                            │
   └──► Cancelled ◄─────────────┘  (annulation : remboursement si déjà payée)
```

- **Annulation** : possible par le client tant que la commande n'est pas `Preparing`.
- **Lot** : un lot appartient à un produit et un producteur, avec une date de production, une quantité et un code unique (celui du QR code).

---

## 5. Les fonctionnalités, par phase

Chaque user story (US) a un numéro, utilisé dans les commits : `feat(US-03): …`.

### Phase 0 : les fondations
- [ ] **US-00** Squelette du projet
  - solution `MarketService` + `MarketService.Tests` au format du guide ;
  - AppHost Aspire qui lance PostgreSQL et l'API ;
  - briques de base : `Result<T>`, `Error`, `CommonErrors`, `ToHttpResult()`, `ValidationBehaviour`, `IDateTimeProvider`, `Entity<T>` ;
  - OpenAPI + Scalar sur `/scalar` ;
  - projet React (Vite + TypeScript) dans `frontend/`.
  - **Terminé quand** : `dotnet build` et `dotnet test` passent, le dashboard Aspire s'ouvre, la page React s'affiche.

### Phase 1 : le catalogue
- [ ] **US-01** Créer, modifier et archiver un produit (admin)
  - nom, description, catégorie, photo, formats (unité + prix + stock) ;
  - un produit archivé n'apparaît plus dans le catalogue, mais reste dans les anciennes commandes.
- [ ] **US-02** Consulter le catalogue (visiteur)
  - liste paginée, filtre par catégorie, recherche par nom, tri par prix ;
  - fiche produit avec ses formats et son stock disponible.
- [ ] **US-03** Gérer les producteurs (admin) : nom, village, commune, photo, petite histoire.
- [ ] **US-04** Enregistrer un lot (admin) et générer son QR code.
- [ ] **US-05** Page publique d'un lot (via le QR code) : produit, producteur, village, date.

### Phase 2 : les commandes
- [ ] **US-06** Panier (côté front, conservé dans le navigateur).
- [ ] **US-07** Passer une commande : lignes, zone de livraison, adresse, téléphone.
  - **Refusé si** : stock insuffisant, produit archivé, zone inconnue.
- [ ] **US-08** Annuler sa commande (règle de la section 4).
- [ ] **US-09** Suivre ses commandes (client) et les faire avancer d'un statut à l'autre (admin).
- [ ] **US-10** Zones de livraison et leurs frais (admin).

### Phase 3 : le paiement
- [ ] **US-11** Payer une commande en Mobile Money via un prestataire (⚠️ À valider : **FedaPay** ou **KKiaPay**).
- [ ] **US-12** Recevoir la confirmation du prestataire (webhook signé), passer la commande en `Paid`, décrémenter le stock.
  - **Idempotent** : un même webhook reçu deux fois ne paie pas deux fois.
- [ ] **US-13** Annuler automatiquement les commandes non payées après 30 minutes (job planifié).

### Phase 4 : les comptes
- [ ] **US-14** Inscription et connexion client (⚠️ À valider : par téléphone + code SMS, ou par e-mail ; prestataire : Auth0 comme dans le guide, ou équivalent).
- [ ] **US-15** Rôle admin et politiques d'accès sur toutes les routes de gestion.
- [ ] **US-16** Tableau de bord admin : commandes du jour, chiffre d'affaires, stocks faibles.

### Phase 5 : la différence
- [ ] **US-17** Diaspora : commander pour un proche, payer par carte (D2).
- [ ] **US-18** Achat groupé (D3).
- [ ] **US-19** Prix du jour (D6).
- [ ] **US-20** Abonnement (D4), puis WhatsApp (D5).

---

## 6. L'architecture technique

### Backend
Un seul service, `MarketService`, qui suit le **GUIDE-ARCHITECTURE-BACKEND** : .NET 10, Minimal API + Carter, MediatR, FluentValidation, EF Core + PostgreSQL (schéma `marketservice`), `Result<T>`, entités riches, Serilog + OpenTelemetry, Aspire, tests xUnit + Testcontainers.

Chaque sujet a son dossier dans `Features/` : `Products`, `Producers`, `Lots`, `Orders`, `Delivery`, `Payments`, `Customers`. Le jour où un sujet devient trop gros (par exemple `Payments`), il devient un service à part.

**Ajoutés plus tard, seulement quand le besoin arrive** :
- Quartz (phase 3, pour l'annulation automatique) ;
- Redis / HybridCache (quand le catalogue sera très consulté) ;
- RabbitMQ + MassTransit (quand il y aura un deuxième service).

### Frontend
React + Vite + TypeScript, dans `frontend/`. Le site est pensé **mobile d'abord** et installable sur le téléphone (PWA). Il appelle l'API en HTTP/JSON (`/api/v1/...`).

### Arborescence
```
beninLocal/
├── CAHIER-DES-CHARGES.md
├── backend/
│   ├── MarketService.sln
│   ├── MarketService/            ← l'API (format du guide)
│   ├── MarketService.Tests/
│   └── MarketService.AppHost/    ← Aspire
└── frontend/                     ← React
```

---

## 7. Le modèle de données (première version)

| Entité | Champs principaux |
|---|---|
| **Product** | id, name, description, category, imageUrl, isArchived, createdAt |
| **ProductVariant** | id, productId, unit, priceXof, stockQuantity |
| **Producer** | id, name, village, commune, story, photoUrl |
| **Lot** | id, code (QR), productId, producerId, producedAt, quantity |
| **Order** | id, number, customerId, status, deliveryZoneId, address, phone, totalXof, deliveryFeeXof, createdAt |
| **OrderLine** | id, orderId, variantId, productName, unit, unitPriceXof, quantity |
| **DeliveryZone** | id, name, feeXof, isActive |
| **Payment** | id, orderId, provider, providerReference, status, amountXof, paidAt |
| **Customer** | id, externalId (auth), fullName, phone, email |

`ProductCategory` : `Beans = 0, Tapioca = 1, Gari = 2, Galette = 3, Maize = 4, Flour = 5, Other = 99`.

`OrderLine` recopie le nom et le prix au moment de la commande : un changement de prix ne modifie pas les anciennes commandes.

---

## 8. L'API

Le front est terminé et définit le contrat exact :
- les formes JSON sont dans [frontend/src/api/types.ts](frontend/src/api/types.ts) ;
- les routes sont dans [frontend/src/api/endpoints.ts](frontend/src/api/endpoints.ts) ;
- la fausse API [frontend/src/mocks/handlers.ts](frontend/src/mocks/handlers.ts) montre le comportement attendu (règles, codes d'erreur, messages).

**Conventions** : JSON en camelCase, enums en texte (`"Gari"`, `"Paid"`…), montants en entiers FCFA (`priceXof`), dates ISO 8601. Erreurs au format Problem Details ; erreurs de validation avec le détail par champ (`errors.phone`, `errors["variants[0].priceXof"]`).

| Verbe | Route | Accès | Réponse | US |
|---|---|---|---|---|
| GET | `/api/v1/products?category&search&sort&page&pageSize` | public | 200 `PagedResult<ProductSummary>` | US-02 |
| GET | `/api/v1/products/{id}` | public | 200 / 404 | US-02 |
| POST | `/api/v1/products` | admin | 201 / 400 | US-01 |
| PUT | `/api/v1/products/{id}` | admin | 200 / 400 / 404 | US-01 |
| DELETE | `/api/v1/products/{id}` | admin | 204 (archive) / 404 | US-01 |
| GET | `/api/v1/producers` | public | 200 | US-03 |
| GET | `/api/v1/producers/{id}` | public | 200 / 404 | US-03 |
| POST | `/api/v1/producers` | admin | 201 / 400 | US-03 |
| PUT | `/api/v1/producers/{id}` | admin | 200 / 400 / 404 | US-03 |
| GET | `/api/v1/lots` | admin | 200 | US-04 |
| POST | `/api/v1/lots` | admin | 201 / 400 | US-04 |
| GET | `/api/v1/lots/{code}` | public | 200 / 404 | US-05 |
| GET | `/api/v1/delivery-zones` | public | 200 | US-10 |
| POST | `/api/v1/delivery-zones` | admin | 201 / 400 / 409 | US-10 |
| PUT | `/api/v1/delivery-zones/{id}` | admin | 200 / 400 / 404 | US-10 |
| POST | `/api/v1/orders` | client | 201 / 400 / 404 / 409 | US-07 |
| GET | `/api/v1/orders/me` | client | 200 | US-09 |
| GET | `/api/v1/orders/{id}` | client (la sienne) ou admin | 200 / 404 | US-09 |
| PATCH | `/api/v1/orders/{id}/cancel` | client | 204 / 404 / 409 | US-08 |
| POST | `/api/v1/orders/{id}/payments` | client | 200 `{ paymentUrl }` / 409 | US-11 |
| POST | `/api/v1/payments/webhook` | prestataire (signé) | 200 | US-12 |
| GET | `/api/v1/admin/dashboard` | admin | 200 | US-16 |
| GET | `/api/v1/admin/orders?status` | admin | 200 | US-09 |
| PATCH | `/api/v1/admin/orders/{id}/status` | admin | 204 / 404 / 409 | US-09 |
| POST | `/api/v1/auth/code` | public | 204 / 400 | US-14 |
| POST | `/api/v1/auth/login` | public | 200 `{ accessToken, user }` / 400 | US-14 |
| GET | `/api/v1/auth/me` | connecté | 200 / 401 | US-14 |

---

## 9. Les exigences non fonctionnelles

- **Mobile et réseau lent** : pages légères, images compressées, chargement rapide en 3G.
- **Sécurité** : identité tirée du JWT, routes admin protégées, webhook de paiement vérifié par signature, aucun secret dans le code.
- **Fiabilité** : un paiement n'est jamais compté deux fois ; le stock ne passe jamais sous zéro.
- **Observabilité** : logs structurés de chaque commande et de chaque paiement.
- **Qualité** : chaque US arrive avec ses tests ; build et tests verts avant chaque commit.

---

## 10. Les décisions ouvertes

| # | Question | Choix par défaut |
|---|---|---|
| Q1 | Premiers clients ? | particuliers au Bénin |
| Q2 | Vendeur unique ou marketplace ? | vendeur unique |
| Q3 | Idées de la v1 ? | D1 (traçabilité) |
| Q4 | Prestataire de paiement ? | FedaPay ou KKiaPay, à comparer |
| Q5 | Connexion par téléphone ou e-mail ? | téléphone |
| Q6 | Zones de livraison de départ ? | Cotonou, Abomey-Calavi, Porto-Novo |
| Q7 | Commande minimum ? | aucune |
| Q8 | Nom et marque du projet ? | « beninLocal » en attendant |
| Q9 | Hébergement ? | à décider avant la mise en ligne |

---

## 11. Le suivi

| Phase | Statut |
|---|---|
| Front (toutes phases v1) | ✅ terminé, fonctionne en mode maquette |
| 0. Fondations (backend) | ⏳ à coder : SDK .NET 10 installé |
| 1. Catalogue | à faire |
| 2. Commandes | à faire |
| 3. Paiement | à faire |
| 4. Comptes | à faire |
| 5. La différence | à faire |
