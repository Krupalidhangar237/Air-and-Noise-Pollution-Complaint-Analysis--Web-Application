# Maharashtra Air & Noise Pollution Complaint Management & Analysis System

A comprehensive, production-grade, full-stack grievance redressal, multi-task machine learning analysis, and operational intelligence platform developed for **Maharashtra, India**.

This system empowers citizens across all 36 districts of Maharashtra to submit geolocated environmental grievances, automatically analyzes grievance text with multi-task NLP/ML models (Pollution Type, 21-Class Source Category, Environmental Severity), routes issues to designated municipal corporations and MPCB divisions, and enables state administrators to supervise operational workflows with full audit logging, calibrated uncertainty review queues, and Power BI executive reporting.

---

## 1. System Architecture

```mermaid
graph TD
    subgraph Citizens of Maharashtra
        CIT[Citizen Web Portal]
        CIT -->|1. Submit Complaint + GPS in MH| API_COMP[Complaint Submission API]
        CIT -->|2. Track Progress 4-Step| API_TRACK[Citizen Tracking API]
        CIT -->|3. Confirm Resolution / Dispute| API_FEED[Resolution Feedback API]
    end

    subgraph State Environmental Command Center
        ADM[Admin Web Console]
        ADM -->|1. Triage & Verify Predictions| API_ADM[Admin Investigation API]
        ADM -->|2. Correct ML Prediction| API_CORR[Model Correction API]
        ADM -->|3. Dispatch Authority| API_DEPT[Department Routing API]
        ADM -->|4. Single-Use Invite Token| API_INV[Officer Onboarding API]
        ADM -->|5. Tamper-evident Audit| API_AUDIT[Audit Trail API]
    end

    subgraph Backend Services FastAPI + SQLAlchemy
        API_COMP --> ML_ENG[Inference Engine]
        API_COMP --> GEO[Maharashtra Geo Validator]
        API_COMP --> DUP[Spatial & Jaccard Duplicate Detector]
        API_COMP --> ROUTE[Rule-based Routing Suggester]
        API_COMP --> PRIO[Heuristic Priority Calculator]
    end

    subgraph Machine Learning Pipeline
        DATA[(Dataset: 5,549 Rows)] --> PREP[TF-IDF + Text Preprocessing]
        PREP --> M_TYPE[Task 1: Type Classifier]
        PREP --> M_CAT[Task 2: 21-Class Source Classifier]
        PREP --> M_SEV[Task 3: Severity Classifier]
        M_TYPE --> BUNDLE[pollution_models.joblib]
        M_CAT --> BUNDLE
        M_SEV --> BUNDLE
        BUNDLE --> ML_ENG
    end

    subgraph Data & BI Layer
        DB[(PostgreSQL / SQLite Dual-Mode)]
        VIEWS[PostgreSQL Reporting Views]
        PBI[Microsoft Power BI Desktop / Service]
        DB --> VIEWS
        VIEWS --> PBI
    end
```

---

## 2. Machine Learning Model Performance

The multi-task machine learning framework was trained on the real 5,549-row Maharashtra dataset (`ml/data/Air_Noise_Pollution_Dataset_New.csv`) using an 80/20 stratified split (4,439 training instances / 1,110 held-out evaluation instances).

| Task | Target Output | Model Algorithm | Measured Accuracy | Macro F1-Score | Weighted F1-Score |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Task 1** | **Pollution Type** (Air vs. Noise) | Stratified LinearSVC + TF-IDF (1-2 N-grams) | **100.0%** | **1.0000** | **1.0000** |
| **Task 2** | **Source Category** (21 Standard Classes) | Stratified Calibrated Logistic Regression + TF-IDF | **94.86%** | **0.9470** | **0.9482** |
| **Task 3** | **Environmental Severity** (Low, Medium, High) | Stratified Calibrated Multinomial Model + TF-IDF | **95.23%** | **0.9527** | **0.9525** |

### Calibrated Uncertainty Handling
- Probability calibration is evaluated on all three classification tasks.
- If predicted source category confidence falls below **0.65 (65%)**, the system automatically flags the grievance with `requires_manual_review = True`.
- During held-out evaluation, **53 out of 1,110 cases (4.77%)** were flagged for manual officer verification, providing human-in-the-loop safety without overwhelming administrative queues.

---

## 3. Key Features

### Citizen Portal
- **Secure Email OTP Authentication:** 6-digit cryptographically secure OTP with rate-limiting, 15-minute expiration, and SHA-256 salted hashing.
- **Mandatory Maharashtra Geospatial Validation:** Submissions are bounded to the exact bounding box of Maharashtra (lat 15.6024–22.0284, lon 72.6369–80.8909) and automatically resolve to one of Maharashtra's 36 administrative districts.
- **Privacy Isolation:** Citizens can only view and manage complaints registered under their own verified account.
- **Interactive 4-Step Progress Tracker:** Visual state progression (`Submitted` &rarr; `Under Review` &rarr; `In Progress` &rarr; `Resolved`).
- **Two-Way Resolution Confirmation Workflow:** Citizens can confirm resolution or dispute it (returning the case to `Under Review` with citizen feedback recorded).

### Administrator Command Center
- **Invitation-Only Onboarding:** Public administrator registration is strictly forbidden. New officers must be onboarded via time-limited, single-use invitation tokens issued by an authorized administrator.
- **Exact Coordinates Geospatial Map:** Administrative investigation screen displays exact incident coordinates on an interactive Leaflet map.
- **Mandatory Rejection Explanation:** An administrator cannot reject a grievance without entering an explicit, mandatory justification reason.
- **ML Prediction Corrections & Retraining Queue:** Administrators can correct erroneous model predictions with stated rationale; approved corrections are tagged for offline retraining without modifying the historical prediction audit.
- **Priority Override:** Allows supervisors to escalate priority (`Low`, `Medium`, `High`, `Critical`) with required justification.
- **Tamper-Evident Audit Logging:** All lifecycle transitions, routing updates, corrections, and invitations are logged with actor, timestamp, and diff deltas.

### Public Transparency & Privacy
- **Public Interactive District Map:** Visualizes district-level grievance counts, Air vs. Noise distribution, and severity density.
- **Strict Suppression Policy:** Zero exact coordinates, zero citizen names, and zero raw complaint descriptions are exposed to the public. Centroid coordinates only.
- **Public Guidelines & Recommendations:** Searchable regulatory advisory covering CPCB and MPCB ambient noise standards and air quality precautions.

### Business Intelligence & Power BI Integration
- Pre-built PostgreSQL views (`vw_complaint_analytics`, `vw_district_hotspots`, `vw_department_workload`, `vw_model_performance`, `vw_monthly_trends`).
- Standardized DAX measure formulas and 3-page dashboard layouts documented in `powerbi/powerbi_setup_guide.md`.
- One-click tabular CSV/JSON export in the administrative web portal.

---

## 4. Technology Stack

- **Backend:** Python 3.13, FastAPI, SQLAlchemy 2.0, Pydantic v2, Uvicorn, Passlib (Argon2 / bcrypt), Python-JOSE (JWT).
- **Machine Learning:** Scikit-Learn, Pandas, NumPy, Joblib.
- **Frontend:** React 19, Vite, React Router v7, Leaflet, React-Leaflet, Lucide React icons.
- **Database:** Dual-mode architecture:
  - SQLite (`pollution_dev.db`) for immediate, zero-friction local execution and automated unit testing.
  - PostgreSQL 18 for production high-concurrency storage and DirectQuery Power BI reporting.
- **Testing:** Pytest, HTTPX, FastAPI TestClient.

---

## 5. Getting Started & Installation

### Prerequisites
- Python 3.10+ (tested on Python 3.13)
- Node.js 18+ and npm (tested on Node v24.16.0)
- PostgreSQL 18 (optional for local SQLite mode)

### Backend Setup
1. Clone the repository and navigate to the project root:
   ```bash
   cd c:\Users\sawan\OneDrive\Desktop\Capstone_new_project
   ```

2. Activate the Python virtual environment:
   ```powershell
   # Windows PowerShell
   .\venv\Scripts\Activate.ps1
   ```

3. Initialize the database and seed initial data:
   ```bash
   python -m backend.app.core.init_db
   ```
   *Seeds 8 Maharashtra municipal authorities, 8 pollution recommendations, superadmin account (`admin@mahapollution.gov.in` / `AdminMaha@2026`), and demo officer invitation.*

4. Launch the FastAPI server:
   ```bash
   python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   - OpenAPI Swagger UI: `http://localhost:8000/docs`
   - Redoc Specification: `http://localhost:8000/redoc`

### Frontend Setup
1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Launch the development server:
   ```bash
   npm run dev
   ```
   - Application URL: `http://localhost:5173`

4. Build for production:
   ```bash
   npm run build
   ```

---

## 6. Running Automated Tests

Run the complete 11-test automated suite verifying security, ML inference, privacy isolation, administrative workflows, and API contracts:

```powershell
.\venv\Scripts\python -m pytest -v backend\tests\
```

**Results:**
- `test_admin_invitations_and_departments` &rarr; **PASSED**
- `test_ml_correction_and_priority_override` &rarr; **PASSED**
- `test_citizen_registration_and_otp_flow` &rarr; **PASSED**
- `test_invitation_only_admin_registration` &rarr; **PASSED**
- `test_geographic_validation_rejects_out_of_bounds` &rarr; **PASSED**
- `test_valid_complaint_submission_and_ml_classification` &rarr; **PASSED**
- `test_citizen_privacy_isolation` &rarr; **PASSED**
- `test_admin_workflow_and_rejection_validation` &rarr; **PASSED**
- `test_public_map_strictly_preserves_privacy` &rarr; **PASSED**
- `test_public_recommendations_endpoint` &rarr; **PASSED**
- `test_public_overview_statistics` &rarr; **PASSED**

---

## 7. Default Credentials (Development & Demonstration)

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Superadmin** | `admin@mahapollution.gov.in` | `AdminMaha@2026` | Full system access, ledger, invitations, audit logs, Power BI |
| **Citizen (Demo)** | Register new citizen via UI | Set during OTP signup | Citizen grievance lodging, tracking, feedback |
| **Admin Invite Token** | Seeded Token | `DEMO-MAHA-ADMIN-INVITE-2026` | Used at `/admin/register` to onboard new officer |

---

## 8. License & Academic Attribution
Developed as an engineering capstone project: *A Hybrid Machine Learning and NLP Framework for Air and Noise Pollution Complaint Analysis in Maharashtra*.
