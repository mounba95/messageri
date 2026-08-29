# Messagerie Direction

Application de messagerie interne (privée + groupes, temps réel, pièces jointes) destinée aux agents et responsables de la Direction. Inspirée de l'ergonomie WhatsApp/Telegram, avec une identité visuelle propre (voir `frontend/tailwind.config.js`, couleurs `brand`/`accent`).

## Structure

```
/backend                # API REST + Socket.IO (Node/Express/Prisma/PostgreSQL)
  /prisma                schema.prisma, seed.js
  /src
    /config              env, client Prisma
    /controllers         logique des routes REST
    /middleware           auth (JWT), rôles, upload (multer), erreurs
    /routes               définition des routes Express
    /services             logique métier (réutilisée par REST et Socket.IO)
    /socket                serveur Socket.IO, présence, diffusion des événements
    /storage               abstraction de stockage (local / S3-MinIO), voir plus bas
    /jobs                  purge automatique par rétention (tâche planifiée)
    /utils
  /tests                  tests d'intégration (Jest + Supertest, contre la vraie base)
  /uploads               fichiers reçus (images/documents/audio/avatars) — driver "local" par défaut

/frontend               # SPA React (Vite/Tailwind)
  /src
    /components          chat/, common/, layout/
    /pages                Login, Dashboard, Chat, Profile, Notifications, admin/*
    /layouts              MainLayout, AuthLayout, AdminLayout
    /contexts             AuthContext, SocketContext
    /hooks                useConversations, useMessages, useNotifications
    /services             clients API (axios) par domaine
    /sockets              client Socket.IO
    /utils
    /tests                setup Vitest
```

## Choix d'architecture notables

- **Groupes = Conversation de type `GROUP`** : pas de table `Group` séparée. `ConversationMember` gère aussi bien les 2 participants d'une conversation privée que les N membres d'un groupe (avec un rôle `MEMBER`/`ADMIN`). Une API `/api/groups` est tout de même exposée par confort (elle réutilise le même service).
- **Rôles** : `Role` est un enum Prisma sur `User` (ADMIN, DIRECTEUR, RESPONSABLE, AGENT), plus simple qu'une table à gérer pour une V1.
- **Stockage fichiers** : abstraction dans `backend/src/storage/` (`localDriver.js` / `s3Driver.js`), sélectionnée via `STORAGE_DRIVER=local|s3` dans `.env`. Le reste de l'application ne manipule que `storage.save()` / `storage.publicUrl()` / `storage.remove()` — jamais de chemin disque en dur. Le driver S3 (compatible MinIO via `S3_ENDPOINT` + `S3_FORCE_PATH_STYLE=true`) est codé et prêt, mais non testé en conditions réelles faute d'identifiants S3/MinIO disponibles pendant le développement — à valider avant mise en production.
- **Statuts de message** : "envoyé" (aucune lecture), "lu" (au moins une lecture par un autre membre) sont réellement suivis via `MessageRead`. Il n'y a pas de statut "reçu" intermédiaire distinct (peu utile avec Socket.IO qui livre en temps réel aux utilisateurs connectés) — simplification assumée.
- **Recherche** : plein texte PostgreSQL (`to_tsvector`/`plainto_tsquery` + index GIN, dictionnaire français) sur le contenu des messages, voir `search.service.js` et la migration `add_fulltext_search`.
- **Rétention** : `src/jobs/retention.job.js` tourne en tâche de fond (premier passage ~1 min après démarrage, puis toutes les 24h) et supprime définitivement (DB + fichier) les messages plus vieux que `AppSettings.messageRetentionDays`. Aucune purge si le champ est vide (conservation illimitée, valeur par défaut).
- **Messages vocaux** : type de message `AUDIO`, upload via l'endpoint dédié `POST /api/upload/audio` (indépendant de la liste de types de fichiers "documents" paramétrable par l'admin — un message vocal est un type de message à part entière, pas une pièce jointe libre).

## Prérequis

- Node.js ≥ 18
- PostgreSQL ≥ 13 (local, Docker, ou distant)

## Installation

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # puis éditer DATABASE_URL, JWT_SECRET si besoin
npm run prisma:migrate # crée les tables
npm run prisma:seed    # crée les comptes et conversations de démonstration
npm run dev             # démarre l'API + Socket.IO sur http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL / VITE_SOCKET_URL par défaut pointent sur localhost:4000
npm run dev              # démarre l'app sur http://localhost:5173
```

## Comptes de démonstration

Mot de passe unique pour tous les comptes : **`Demo@2026`**

| Rôle | Email |
|---|---|
| DIRECTEUR (Directeur Général) | amadou.diallo@direction.test |
| DIRECTEUR (SI) | fatoumata.keita@direction.test |
| RESPONSABLE (Informatique) | moussa.traore@direction.test |
| AGENT (Informatique) | aicha.coulibaly@direction.test |
| AGENT (État Civil) | ibrahim.sangare@direction.test |
| AGENT (Secrétaire) | mariam.cisse@direction.test |
| ADMIN | oumar.konate@direction.test |

Toutes les données (noms, emails, matricules) sont fictives.

## Scripts

**Backend** (`backend/package.json`) : `dev`, `start`, `build` (prisma generate), `prisma:migrate`, `prisma:deploy`, `prisma:seed`, `prisma:studio`, `test` (Jest + Supertest).

**Frontend** (`frontend/package.json`) : `dev`, `build`, `preview`, `test` (Vitest + Testing Library).

## Tests

Les tests backend (`cd backend && npm test`) sont des tests d'intégration réels contre la base PostgreSQL configurée dans `.env` (pas de mocks) : ils créent leurs propres utilisateurs `TEST-*` et les nettoient (cascade sur leurs conversations) en fin de suite, sans jamais toucher aux comptes de démonstration. Couvrent : login/JWT, conversations privées, messages (envoi/édition/suppression pour moi/pour tous/réactions), groupes (création/ajout/promotion admin/retrait/suppression), permissions, recherche plein texte.

Les tests frontend (`cd frontend && npm test`) sont des tests unitaires (utilitaires de formatage, composants `Avatar`/`Badge`) avec Vitest + Testing Library.

## Notifications navigateur

À la connexion, l'app demande l'autorisation d'afficher des notifications système (`Notification.requestPermission()`). Si accordée, une notification native s'affiche pour tout nouveau message quand l'onglet n'est pas au premier plan ; un clic dessus ramène l'onglet au premier plan et ouvre la conversation concernée.

## Personnalisation identité visuelle

- Couleurs : `frontend/tailwind.config.js` → `theme.extend.colors.brand` / `accent`.
- Nom de l'app : `frontend/.env` → `VITE_APP_NAME`.
- Logo/favicon : `frontend/public/favicon.svg` et le badge "D" dans `AuthLayout.jsx` / `SideNav.jsx` (à remplacer par un vrai logo image).
