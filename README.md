# CIVIX: Smart Public Issue Management Platform
> **Tagline: Report. Resolve. Transform.**

[![Node.js Version](https://img.shields.io/badge/Node.js-v22+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/React-v18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-v1.9-199900?logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-v4.8-010101?logo=socket.io&logoColor=white)](https://socket.io/)
[![Google Gemini](https://img.shields.io/badge/Gemini_1.5_Flash-AI_Triage-4285F4?logo=google-gemini&logoColor=white)](https://ai.google.dev/)
[![Express.js](https://img.shields.io/badge/Express.js-v4.21-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8.9-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Auth System](https://img.shields.io/badge/Auth-4_Role_RBAC_+_First_Login_Guard-10B981)](#)
[![Tests](https://img.shields.io/badge/Tests-59_Passed_/_0_Failed-success)](#)

---

## 1. Executive Summary & Product Vision

**CIVIX** is an enterprise-grade civic technology platform connecting citizens, municipal administrators, government departments, and on-ground field workers through one centralized, auditable system.

- **Initial Demonstration Location**: **Ludhiana, Punjab, India** (Metropolitan Bounding Box: `30.78° N – 31.02° N`, `75.70° E – 76.05° E`).
- **Municipal Coverage**: Municipal Corporation Ludhiana (Zone A, B, C, & D), covering Model Town, Civil Lines, Focal Point, Dugri, Pakhowal Road, Sarabha Nagar, BRS Nagar, Haibowal, Shimlapuri, and Industrial Area.
- **Architectural Scalability**: Built with modular GeoJSON spatial queries, scalable role guards, automated SLA escalation queues, and real-time WebSockets, designed for multi-city expansion across India.

---

## 2. Four User Roles & Access Architecture

CIVIX enforces strict Role-Based Access Control (RBAC) across four distinct roles:

```mermaid
graph TD
    classDef super fill:#fee2e2,stroke:#ef4444,stroke-width:2px,color:#991b1b;
    classDef gov fill:#dbeafe,stroke:#3b82f6,stroke-width:2px,color:#1e40af;
    classDef worker fill:#fef3c7,stroke:#f59e0b,stroke-width:2px,color:#92400e;
    classDef citizen fill:#dcfce7,stroke:#10b981,stroke-width:2px,color:#065f46;

    SA["SUPER_ADMIN\nPlatform Controller\n/admin/dashboard"]:::super
    GO["GOVERNMENT_OFFICER\nDivisional Head\n/government/dashboard"]:::gov
    FW["FIELD_WORKER\nMunicipal Technician\n/worker/dashboard"]:::worker
    CZ["CITIZEN\nLudhiana Resident\n/citizen/dashboard"]:::citizen

    SA -->|Supervises| GO
    SA -->|Manages Workforce| FW
    SA -->|Platform Analytics & Settings| SA
    GO -->|Triages Ludhiana Complaints| FW
    GO -->|Monitors Operations| FW
    CZ -->|Reports Public Issues| GO
    FW -->|Resolves Tasks With Proof| CZ
```

| Role | Primary Dashboard Route | Permissions & Operational Scope |
|---|---|---|
| **SUPER_ADMIN** | `/admin/dashboard` | Complete platform control, manage all complaints, create/manage government officers & departments, create/edit/deactivate workers, assign workers to departments/complaints, view all citizens, access full platform analytics, manage platform settings. |
| **GOVERNMENT_OFFICER** | `/government/dashboard` | Oversees Ludhiana municipal operations, views all Ludhiana complaints, reviews and triages issues, dispatches authorized workers, monitors SLA timelines, verifies completed repairs, views department performance and city analytics. *Cannot access Super Admin administrative tools.* |
| **FIELD_WORKER** | `/worker/dashboard` | Accesses assigned work queue, views GPS incident locations on OpenStreetMap, updates task states (`Assigned` $\rightarrow$ `In Progress` $\rightarrow$ `Resolved`), uploads photo resolution proof with remarks, toggles availability status. |
| **CITIZEN** | `/citizen/dashboard` | Submits public civic issues with photos, geofenced GPS map pinning, tracks personal complaint lifecycle, upvotes neighboring issues, reopens unsatisfactory resolutions. |

---

## 3. Production Authentication & Security Guardrails

### 1. Zero Insecure Demo Shortcuts
The login interface is a genuine, high-trust SaaS portal (`/login`):
- **No demo quick-fill buttons or exposed passwords**.
- **Show/Hide password toggles** with Lucide icons.
- **"Remember email on this device"** option using local secure storage.
- **"Forgot password?" recovery modal** providing official Ludhiana Municipal Corporation helpdesk protocols.

### 2. Mandatory First-Login Password Change
- Administrator and officer seed accounts are provisioned with `mustChangePassword: true`.
- Upon initial sign-in, the system automatically redirects the user to `/change-password`.
- Protected routes block dashboard navigation until a private, permanent password (min 6 characters) is set via `PATCH /api/auth/change-password`.
- Upon success, `mustChangePassword` is cleared to `false` and the user proceeds to their role dashboard.

### 3. Server-Side Role Tampering Prevention
- Public user registration (`POST /api/auth/register`) strictly sets `role: 'CITIZEN'`.
- Any `role` submitted in the registration payload (`SUPER_ADMIN`, `admin`, `department`) is discarded on the backend.
- Municipal officer and field worker accounts can only be created by an authenticated `SUPER_ADMIN` via `POST /api/users/staff`.

### 4. Automatic Role-Based Dashboard Redirection
Login automatically routes each authenticated role to its dedicated dashboard:
- `SUPER_ADMIN` $\rightarrow$ `/admin/dashboard`
- `GOVERNMENT_OFFICER` $\rightarrow$ `/government/dashboard`
- `FIELD_WORKER` $\rightarrow$ `/worker/dashboard`
- `CITIZEN` $\rightarrow$ `/citizen/dashboard`

---

## 4. Initial Seed Accounts & 25 Demonstration Field Workers

### Seed Commands
CIVIX provides three dedicated, idempotent seed scripts with npm shortcuts:

```bash
# 1. Seed Initial Super Admin (doom@doom.com / 123456)
npm run seed:admin

# 2. Seed Government Head Officer (gov@gov.com / 123456)
npm run seed:government

# 3. Seed 25 Demonstration Field Workers across 5 Departments
npm run seed:workers
```

### Initial Administrative Credentials

| Account | Email | Initial Password | Role | First Login Flow |
|---|---|---|---|---|
| **Super Admin** | `doom@doom.com` | `123456` | `SUPER_ADMIN` | Prompts `/change-password` |
| **Government Head Officer** | `gov@gov.com` | `123456` | `GOVERNMENT_OFFICER` | Prompts `/change-password` |
| **Citizen (Demo)** | `citizen.gurpreet@gmail.com` | `CitizenPass@2026` | `CITIZEN` | Direct dashboard access |

### 25 Synthetic Demonstration Field Workers (5 Per Department)

All 25 demonstration workers are seeded with unique employee IDs, Ludhiana localities, and individual distinct passwords:

| Department | Code | Employee IDs | Sample Localities | Specializations | Example Account & Password |
|---|---|---|---|---|---|
| **Roads & Infrastructure** | `RD` | `LMC-RD-01` to `05` | Model Town, Sarabha Nagar, Focal Point, Dugri, Civil Lines | Pothole Repair, Road Resurfacing, Asphalt Patching, Footpath Repair, Divider Maintenance | `worker.rd01@civix.ludhiana.demo.gov.in`<br>`Tech#RD01!LMC` |
| **Solid Waste Management** | `WM` | `LMC-WM-01` to `05` | Pakhowal Road, Shimlapuri, Haibowal, BRS Nagar, Industrial Area | Garbage Collection, Waste Compaction, Street Sweeping, Dump Yard Disposal, Sanitary Inspection | `worker.wm01@civix.ludhiana.demo.gov.in`<br>`Tech#WM01!LMC` |
| **Water Supply & Sewerage** | `WS` | `LMC-WS-01` to `05` | Civil Lines, Model Town, Dugri, Focal Point, Shimlapuri | Water Leakage, Pipeline Joint Welding, Tubewell Operation, Water Pressure Testing, Valve Repair | `worker.ws01@civix.ludhiana.demo.gov.in`<br>`Tech#WS01!LMC` |
| **Street Lighting & Electricity** | `EL` | `LMC-EL-01` to `05` | Sarabha Nagar, Pakhowal Road, BRS Nagar, Haibowal, Model Town | Streetlight Repair, LED Pole Replacement, Cable Jointing, Feeder Box Maintenance, Electrical Surge Control | `worker.el01@civix.ludhiana.demo.gov.in`<br>`Tech#EL01!LMC` |
| **Drainage & Flood Control** | `DR` | `LMC-DR-01` to `05` | Focal Point, Shimlapuri, Industrial Area, Haibowal, Civil Lines | Drainage De-silting, Sewer Maintenance, Manhole Cover Repair, Monsoon Waterlogging Pump, Underground Jetting | `worker.dr01@civix.ludhiana.demo.gov.in`<br>`Tech#DR01!LMC` |

---

## 5. REST API Architecture Summary

### Authentication & Account Security
- `POST /api/auth/register`: Citizen registration (strictly forces `role: 'CITIZEN'`)
- `POST /api/auth/login`: Authenticate and issue HTTP-only `civix_token` cookie
- `POST /api/auth/logout`: Revoke cookie
- `GET /api/auth/me`: Get current authenticated user profile and permissions
- `PATCH /api/auth/change-password`: Update password (clears `mustChangePassword` flag)

### Civic Issue Management
- `POST /api/complaints`: Submit new complaint (Ludhiana geofence validated)
- `POST /api/complaints/check-duplicate`: Duplicate detection using GPS distance & category matching
- `GET /api/complaints`: List complaints with category, status, priority, and overdue filters
- `GET /api/complaints/:id`: Populated complaint audit details with full transition history
- `PATCH /api/complaints/:id/status`: Transition complaint status (with resolution proof photos)
- `PATCH /api/complaints/:id/priority`: Super Admin change priority & recalculate SLA
- `PATCH /api/complaints/:id/assign`: Assign department and worker
- `POST /api/complaints/:id/upvote`: Atomic citizen upvote toggle
- `POST /api/complaints/:id/reopen`: Citizen reopen resolved complaint
- `POST /api/complaints/:id/internal-notes`: Municipal internal departmental deliberation notes

### Workforce & Administration
- `GET /api/users/workers`: Filter workers by department, specialization, availability
- `PATCH /api/users/workers/:id/availability`: Admin/Department toggle worker availability
- `PATCH /api/users/worker-availability`: Field worker self-update availability
- `POST /api/users/staff`: Super Admin creation of verified officer/worker accounts
- `GET /api/users/admin/analytics`: Aggregated platform statistics, category trends, ward distributions

### AI Triage & Transparency
- `POST /api/ai/analyze`: Google Gemini 1.5 Flash AI categorization, urgency priority, and department triage
- `GET /api/complaints/public`: Public civic transparency feed with privacy masking

---

## 6. Verification & Automated Test Suite

CIVIX includes a comprehensive end-to-end integration test runner validating all systems:

```bash
# Run complete integration test suite
npm run test:api --prefix server
```

### Verified Test Assertions (59 Passed, 0 Failed)
1. **Health Check**: `GET /api/health` returns status 200.
2. **Multi-Role Authentication**: Super Admin, Government Officer, Field Worker, and Citizen logins succeed.
3. **Citizen Complaint Creation**: Issue submitted within Ludhiana boundary receives unique formatted ID (e.g. `CVX-2026-XXXXX`).
4. **Duplicate Issue Prevention**: Detects nearby incidents in the same category within radius.
5. **Atomic Upvote Toggle**: Increment/decrement without race conditions.
6. **Workflow Assignment**: Triaged and dispatched to specialized municipal department and worker.
7. **Technician Workflow**: Status transitions from `Submitted` $\rightarrow$ `Assigned` $\rightarrow$ `In Progress` $\rightarrow$ `Resolved`.
8. **Resolution Proof**: Photo proof and remediation remarks stored in audit history.
9. **Citizen Reopen Action**: Allows reopening resolved complaints.
10. **Notification Bell**: Live unread counts and mark-all-as-read endpoints.
11. **Negative Security Validation**: Unauthorized status transitions by unauthorized roles are rejected with 403/500.
12. **Geofencing**: Out-of-bounds coordinates outside Ludhiana boundary are rejected with status 400.
13. **Public Transparency**: Public endpoints accessible without authentication; citizen private emails masked.
14. **AI Triage Engine**: Accurate category classification and department recommendations.
15. **Workforce Availability**: Dynamic toggling of technician operational states (`Available` $\leftrightarrow$ `On Leave`).
16. **Super Admin Seed & First Login**: `doom@doom.com` logs in with `mustChangePassword: true`, completes `PATCH /api/auth/change-password`, and clears flag.
17. **Government Head Officer Seed**: `gov@gov.com` logs in with `GOVERNMENT_OFFICER` role, changes password, views Ludhiana complaints, and is blocked from Super Admin staff creation (403 Forbidden).
18. **25 Field Workers Roster**: Database verifies $\ge 25$ active workers across all 5 departments with 100% unique employee IDs.
19. **Field Worker Authentication**: Technician logs in using distinct individual password (`Tech#RD01!LMC`).
20. **Citizen Privilege Escalation Guard**: Citizen registration payload with `role: 'SUPER_ADMIN'` strictly defaults to `'CITIZEN'`.

---

## 7. Installation & Quick Start

```bash
# 1. Clone repository and navigate to root
cd Civix

# 2. Install dependencies
npm install --prefix server
npm install --prefix client

# 3. Seed MongoDB database with initial accounts and 25 workers
node server/scripts/seedWorkers.js
node server/scripts/seedSuperAdmin.js
node server/scripts/seedGovernmentOfficer.js

# 4. Run automated test suite
node server/utils/testApi.js

# 5. Build client for production verification
npm run build --prefix client

# 6. Start development servers
# Terminal 1: Backend API + Socket.io Server (Port 5000)
npm run dev --prefix server

# Terminal 2: Vite React Frontend (Port 5173)
npm run dev --prefix client
```

Open [http://localhost:5173](http://localhost:5173) to access the CIVIX portal.
Public Transparency Dashboard: [http://localhost:5173/transparency](http://localhost:5173/transparency).
