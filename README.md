# 📁 DocManager — Application Complète
## Django + React.js + SQLite

---

## 🏗️ Structure du projet

```
DocManager/
├── backend/                    ← API Django REST + SQLite
│   ├── config/
│   │   ├── settings/
│   │   │   ├── base.py         ← Config principale (SQLite ici)
│   │   │   └── development.py
│   │   ├── urls.py             ← Routes API /api/v1/
│   │   └── wsgi.py
│   ├── core/                   ← Modules partagés
│   │   ├── models.py           ← TimeStampedModel, SoftDeleteModel
│   │   ├── pagination.py
│   │   ├── permissions.py      ← IsAdmin, IsManagerOrAdmin
│   │   └── utils.py
│   ├── apps/
│   │   ├── users/              ← Auth JWT + Gestion utilisateurs
│   │   ├── folders/            ← Dossiers en arborescence
│   │   ├── documents/          ← Documents + Versioning + Partage
│   │   ├── audit/              ← Journal d'activité
│   │   └── notifications/      ← Notifications in-app
│   ├── scripts/
│   │   └── init_data.py        ← Données de test
│   ├── media/                  ← Fichiers uploadés
│   ├── requirements.txt
│   ├── .env                    ← Variables d'environnement
│   └── manage.py
│
├── frontend/                   ← Interface React.js
│   ├── src/
│   │   ├── api/
│   │   │   ├── axios.js        ← HTTP client + JWT auto-refresh
│   │   │   └── endpoints.js    ← Tous les appels API
│   │   ├── store/
│   │   │   └── authStore.js    ← Zustand: auth state
│   │   ├── components/
│   │   │   ├── Layout/         ← Sidebar + Header + Layout
│   │   │   └── common/         ← Modal, Pagination, Badge...
│   │   ├── pages/
│   │   │   ├── Login/          ← Page connexion
│   │   │   ├── Dashboard/      ← Tableau de bord
│   │   │   ├── Documents/      ← Gestion documents
│   │   │   ├── Folders/        ← Gestion dossiers
│   │   │   ├── Users/          ← Gestion utilisateurs
│   │   │   ├── Audit/          ← Journal d'activité
│   │   │   ├── Profile/        ← Profil utilisateur
│   │   │   └── Settings/       ← Paramètres
│   │   └── utils/helpers.js
│   ├── package.json
│   └── vite.config.js          ← Proxy vers backend :8000
│
├── start_backend.bat           ← Démarrer le backend (Windows)
├── start_frontend.bat          ← Démarrer le frontend (Windows)
└── README.md
```

---

## ✅ Prérequis

| Outil | Version | Téléchargement |
|-------|---------|----------------|
| Python | 3.10, 3.11 ou 3.12 | https://www.python.org/downloads/ |
| Node.js | 18+ | https://nodejs.org/ |
| pip | Inclus avec Python | — |
| npm | Inclus avec Node.js | — |

> ⚠️ **Éviter Python 3.14** — trop récent, certaines librairies incompatibles.

---

## 🚀 Installation et démarrage

### Option A — Démarrage automatique (Windows)

Double-clic sur **`start_backend.bat`** (Terminal 1)

Double-clic sur **`start_frontend.bat`** (Terminal 2)

---

### Option B — Démarrage manuel

#### 🔧 Backend (Terminal 1)

```bash
# 1. Entrer dans le dossier backend
cd DocManager/backend

# 2. Créer environnement virtuel (recommandé)
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Linux/Mac

# 3. Installer les dépendances
pip install -r requirements.txt

# 4. Créer les tables de la base de données
python manage.py makemigrations users folders documents audit notifications
python manage.py migrate

# 5. Injecter des données de test
python manage.py shell < scripts/init_data.py

# 6. Lancer le serveur
python manage.py runserver
```

**✅ Backend disponible sur : http://localhost:8000**

---

#### 🎨 Frontend (Terminal 2)

```bash
# 1. Entrer dans le dossier frontend
cd DocManager/frontend

# 2. Installer les dépendances npm
npm install

# 3. Lancer le serveur de développement
npm run dev
```

**✅ Frontend disponible sur : http://localhost:3000**

---

## 🔑 Comptes de test

| Utilisateur | Mot de passe | Rôle | Département |
|-------------|-------------|------|-------------|
| `admin` | `Admin123!` | Administrateur | Direction |
| `ahmed.m` | `User123!` | Manager | Finance |
| `chaima.r` | `User123!` | Utilisateur | HR |
| `brahim.k` | `User123!` | Manager | Marketing |
| `driss.m` | `User123!` | Utilisateur | Juridique |

---

## 🗂️ Pages de l'application

| Page | URL | Description |
|------|-----|-------------|
| Login | `/login` | Connexion avec JWT |
| Dashboard | `/dashboard` | Statistiques + activité récente |
| Documents | `/documents` | Liste, upload, filtre, téléchargement |
| Dossiers | `/folders` | Arborescence + contenu |
| Utilisateurs | `/users` | CRUD utilisateurs (admin) |
| Audit | `/audit` | Journal de toutes les actions |
| Profil | `/profile` | Modifier son profil + mot de passe |
| Paramètres | `/settings` | Config + notifications + sécurité |

---

## 📡 API REST — Endpoints principaux

### Authentification
```
POST   /api/v1/auth/login/           → Connexion
POST   /api/v1/auth/logout/          → Déconnexion
POST   /api/v1/auth/refresh/         → Renouveler token
GET    /api/v1/auth/me/              → Mon profil
PATCH  /api/v1/auth/me/              → Modifier mon profil
POST   /api/v1/auth/change-password/ → Changer mot de passe
```

### Documents
```
GET    /api/v1/documents/                    → Liste + filtres
POST   /api/v1/documents/                    → Upload fichier
GET    /api/v1/documents/{id}/               → Détail
PATCH  /api/v1/documents/{id}/               → Modifier
DELETE /api/v1/documents/{id}/               → Supprimer
GET    /api/v1/documents/{id}/download/      → Télécharger
POST   /api/v1/documents/{id}/new_version/   → Nouvelle version
PATCH  /api/v1/documents/{id}/toggle_favorite/
PATCH  /api/v1/documents/{id}/change_status/
POST   /api/v1/documents/{id}/share/
GET    /api/v1/documents/stats/
GET    /api/v1/documents/my_documents/
GET    /api/v1/documents/favorites/
```

### Dossiers
```
GET    /api/v1/folders/               → Liste
POST   /api/v1/folders/               → Créer
GET    /api/v1/folders/tree/          → Arborescence
GET    /api/v1/folders/{id}/ancestors/→ Breadcrumb
GET    /api/v1/folders/{id}/documents/→ Documents du dossier
```

### Utilisateurs (Admin)
```
GET    /api/v1/users/                    → Liste
POST   /api/v1/users/                    → Créer
PATCH  /api/v1/users/{id}/toggle_active/ → Activer/désactiver
PATCH  /api/v1/users/{id}/change_role/   → Changer rôle
GET    /api/v1/users/stats/              → Statistiques
```

### Audit
```
GET    /api/v1/audit/          → Journal (manager/admin)
GET    /api/v1/audit/summary/  → Résumé par action
```

---

## 🔍 Filtres disponibles (Documents)

```bash
# Recherche texte
GET /api/v1/documents/?search=rapport

# Par statut
GET /api/v1/documents/?status=active
GET /api/v1/documents/?status=review
GET /api/v1/documents/?status=archived

# Par type de fichier
GET /api/v1/documents/?file_type=pdf
GET /api/v1/documents/?file_type=docx

# Par dossier
GET /api/v1/documents/?folder=1

# Par date
GET /api/v1/documents/?date_from=2025-01-01&date_to=2025-12-31

# Pagination
GET /api/v1/documents/?page=2&page_size=20

# Tri
GET /api/v1/documents/?ordering=-created_at
GET /api/v1/documents/?ordering=title
```

---

## 🛡️ Permissions par rôle

| Action | user | manager | admin |
|--------|:----:|:-------:|:-----:|
| Voir documents publics | ✅ | ✅ | ✅ |
| Uploader des documents | ✅ | ✅ | ✅ |
| Modifier ses documents | ✅ | ✅ | ✅ |
| Modifier tous les docs | ❌ | ✅ | ✅ |
| Supprimer ses docs | ✅ | ✅ | ✅ |
| Voir audit log | ❌ | ✅ | ✅ |
| Gérer utilisateurs | ❌ | ❌ | ✅ |
| Accès Admin Django | ❌ | ❌ | ✅ |

---

## 🗃️ Base de données SQLite

Le fichier `backend/db.sqlite3` est créé automatiquement après `migrate`.

**Tables créées :**

| Table | Contenu |
|-------|---------|
| `dm_users` | Utilisateurs avec rôles |
| `dm_folders` | Dossiers en arborescence |
| `dm_documents` | Documents avec métadonnées |
| `dm_document_versions` | Historique des versions |
| `dm_document_shares` | Partages entre utilisateurs |
| `dm_audit_logs` | Journal de toutes les actions |
| `dm_notifications` | Notifications in-app |

---

## ⚙️ Configuration `.env`

Le fichier `backend/.env` contient :

```env
SECRET_KEY=docmanager-secret-key-sqlite-2025-iseem-eljadida
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
MAX_UPLOAD_MB=50
ACCESS_TOKEN_HOURS=8
REFRESH_TOKEN_DAYS=7
```

---

## 🐛 Problèmes fréquents

### "No module named X"
```bash
pip install -r requirements.txt
```

### "ModuleNotFoundError: No module named 'decouple'"
```bash
pip install python-decouple
```

### Erreur de migration
```bash
# Supprimer et recréer
python manage.py migrate --run-syncdb
```

### Port déjà utilisé
```bash
# Changer le port backend
python manage.py runserver 8001

# Modifier vite.config.js : proxy target → http://localhost:8001
```

### CORS Error dans le navigateur
Vérifier que `CORS_ORIGINS` dans `.env` contient bien l'URL du frontend.

---

## 📦 Technologies utilisées

### Backend
- **Django 4.2** — Framework web Python
- **DRF 3.15** — Django REST Framework
- **SimpleJWT** — Authentification JWT
- **SQLite** — Base de données (intégrée, sans installation)
- **django-filter** — Filtres avancés

### Frontend
- **React 18** — Interface utilisateur
- **React Router v6** — Navigation
- **Axios** — Requêtes HTTP
- **TanStack Query** — Gestion du cache et des données
- **Zustand** — State management
- **Lucide React** — Icônes
- **React Dropzone** — Upload de fichiers
- **React Hot Toast** — Notifications

---

## 👨‍💻 Développé pour ISEEM — El Jadida
