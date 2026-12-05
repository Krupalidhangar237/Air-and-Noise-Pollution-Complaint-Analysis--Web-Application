# Power BI Environmental Reporting Solution & Setup Guide
## Air & Noise Pollution Complaint Management System (Maharashtra, India)

This guide provides end-to-end instructions for configuring Microsoft Power BI Desktop and Power BI Service to connect with the Maharashtra Environmental Grievance Management System backend database, model relationships, author DAX measures, and publish executive operational dashboards.

---

## 1. Architecture Overview

```mermaid
graph LR
    subgraph PostgreSQL Database
        T1[(complaints)]
        T2[(ml_predictions)]
        T3[(departments)]
        T4[(ml_corrections)]
        V1[vw_complaint_analytics]
        V2[vw_district_hotspots]
        V3[vw_department_workload]
        V4[vw_model_performance]
        V5[vw_monthly_trends]
        T1 --> V1
        T2 --> V1
        T3 --> V1
        T1 --> V2
        T1 --> V3
        T2 --> V4
        T4 --> V4
    end

    subgraph Power BI Desktop
        CONN[PostgreSQL Native Connector / REST API Export]
        CONN --> M1[Fact: vw_complaint_analytics]
        CONN --> M2[Dim: vw_district_hotspots]
        CONN --> M3[Dim: vw_department_workload]
        CONN --> M4[Gov: vw_model_performance]
        CONN --> M5[Time: vw_monthly_trends]
        M1 --> DAX[DAX Measures & KPIs]
        DAX --> DASH[3-Page Executive Dashboard]
    end

    subgraph Delivery & Embed
        DASH --> PBIX[Pollution_Analytics.pbix]
        DASH --> CLOUD[Power BI Service]
        CLOUD --> EMBED[Administrative Command Center Embed]
    end
```

---

## 2. PostgreSQL Connection Parameters

Power BI connects directly to the system's PostgreSQL 18 instance running on Windows.

| Parameter | Recommended Production Value | Local Development Value |
| :--- | :--- | :--- |
| **Server** | `localhost:5432` or Production Host FQDN | `localhost:5432` |
| **Database** | `pollution_db` | `pollution_db` |
| **Authentication** | Database Credentials (User/Password) | `postgres` / configured password |
| **Connectivity Mode** | **DirectQuery** (for live telemetry) or **Import** (for high performance) | **Import** (scheduled 15-min refresh) |
| **SSL Mode** | Require (Production) | Prefer / Disable (Local) |

> [!TIP]
> If developing without an active PostgreSQL instance, administrators can navigate to **Admin -> Power BI** in the web app and click **Export Power BI CSV** to ingest standardized CSV data directly into Power BI Desktop via `Get Data -> Text/CSV`.

---

## 3. Step-by-Step Power BI Desktop Connection

1. **Launch Power BI Desktop** on Windows.
2. In the Home Ribbon, click **Get Data** &rarr; select **More...** &rarr; search for **PostgreSQL database** &rarr; click **Connect**.
3. In the PostgreSQL connection dialog:
   - **Server:** `localhost:5432`
   - **Database:** `pollution_db`
   - **Data Connectivity mode:** Select **Import** or **DirectQuery**.
4. In the Credentials window, select **Database** (left tab), enter your PostgreSQL username and password, then click **Connect**.
5. In the **Navigator** pane, expand `pollution_db` and select the analytical views:
   - `vw_complaint_analytics` (Fact Table)
   - `vw_district_hotspots`
   - `vw_department_workload`
   - `vw_model_performance`
   - `vw_monthly_trends`
6. Click **Transform Data** to inspect column data types (e.g. Ensure `exact_latitude` and `exact_longitude` are typed as `Decimal Number`), then click **Close & Apply**.

---

## 4. Dimensional Data Model & Relationships

Configure the following relationships in the **Model View** of Power BI:

```
[vw_district_hotspots] (1) <--- (M) [vw_complaint_analytics]
  Key: district == administrative_district (Single Direction)

[vw_department_workload] (1) <--- (M) [vw_complaint_analytics]
  Key: department_code == department_code (Single Direction)

[vw_model_performance] (1) <--- (M) [vw_complaint_analytics]
  Key: model_version == ml_model_version (Single Direction)
```

---

## 5. Standard DAX Measures Specification

Create a dedicated measure table called `_Measures` and add the following DAX calculations:

### 1. Total Complaints Count
```dax
Total Complaints = COUNTROWS('vw_complaint_analytics')
```

### 2. Air Pollution Proportion
```dax
Air Complaints Count = 
CALCULATE(
    COUNTROWS('vw_complaint_analytics'),
    'vw_complaint_analytics'[pollution_type] = "Air"
)

Air Complaints % = 
DIVIDE([Air Complaints Count], [Total Complaints], 0)
```

### 3. Noise Pollution Proportion
```dax
Noise Complaints Count = 
CALCULATE(
    COUNTROWS('vw_complaint_analytics'),
    'vw_complaint_analytics'[pollution_type] = "Noise"
)

Noise Complaints % = 
DIVIDE([Noise Complaints Count], [Total Complaints], 0)
```

### 4. High Environmental Severity Ratio
```dax
High Severity Count = 
CALCULATE(
    COUNTROWS('vw_complaint_analytics'),
    'vw_complaint_analytics'[environmental_severity] = "High"
)

High Severity % = 
DIVIDE([High Severity Count], [Total Complaints], 0)
```

### 5. Municipal Resolution Rate
```dax
Resolved Complaints Count = 
CALCULATE(
    COUNTROWS('vw_complaint_analytics'),
    'vw_complaint_analytics'[lifecycle_status] = "Resolved"
)

Resolution Rate % = 
DIVIDE([Resolved Complaints Count], [Total Complaints], 0)
```

### 6. Citizen Resolution Confirmation Rate
```dax
Citizen Confirmed Count = 
CALCULATE(
    COUNTROWS('vw_complaint_analytics'),
    'vw_complaint_analytics'[confirmed_by_citizen] = TRUE()
)

Citizen Confirmation % = 
DIVIDE([Citizen Confirmed Count], [Resolved Complaints Count], 0)
```

### 7. ML Uncertainty Review Flag Rate
```dax
Uncertain Predictions Count = 
CALCULATE(
    COUNTROWS('vw_complaint_analytics'),
    'vw_complaint_analytics'[is_flagged_uncertain] = TRUE()
)

ML Uncertainty Rate % = 
DIVIDE([Uncertain Predictions Count], [Total Complaints], 0)
```

### 8. Mean Algorithmic Confidence
```dax
Avg ML Category Confidence = 
AVERAGE('vw_complaint_analytics'[category_confidence_score])
```

---

## 6. Recommended 3-Page Dashboard Layout

### Page 1: State Environmental Executive Overview
- **Header:** Maharashtra Pollution Grievance Command Center (Statewide Overview).
- **Top KPI Cards:**
  - `[Total Complaints]` | `[Air Complaints %]` | `[Noise Complaints %]` | `[High Severity %]` | `[Resolution Rate %]`
- **Visual 1 (Choropleth / Map):** Maharashtra Map plotting `vw_district_hotspots` using `centroid_latitude`, `centroid_longitude`, and bubble size representing `total_complaints`, colored by `high_severity_complaints`.
- **Visual 2 (Time Series):** Line chart showing Monthly Trends of Air vs. Noise complaints from `vw_monthly_trends`.
- **Visual 3 (Donut Chart):** Distribution of complaints by `environmental_severity` (High, Medium, Low).
- **Visual 4 (Horizontal Bar Chart):** Top 7 Reported Source Categories (e.g. Fine Particulate Smog, Loudspeakers, Construction Noise).

### Page 2: Municipal Operations & Departmental SLAs
- **Header:** Departmental Caseload & Operational Clearance Performance.
- **Visual 1 (Stacked Bar Chart):** Complaints by `assigned_department_name` broken down by `lifecycle_status` (Submitted, Under Review, In Progress, Resolved).
- **Visual 2 (Gauge / KPI):** Municipal Resolution Rate % vs. Target SLA (85%).
- **Visual 3 (Matrix Grid):** Departmental Workload Ledger:
  - Columns: Department Name, Active Caseload, In-Field Investigations, Resolved Cases, Citizen Confirmed, Re-Opened Disputed Cases.
- **Slicers:** District Filter, Lifecycle Status, Date Range Slider.

### Page 3: Machine Learning Model Governance & Active Retraining
- **Header:** Multi-Task NLP / ML Model Governance & Telemetry.
- **Visual 1 (Card Metrics):** Model Version Tag, Uncertainty Review Rate (<65%), Average Confidence Score.
- **Visual 2 (Histogram):** Distribution of `category_confidence_score` (binned into 10% buckets: 50-60%, 60-70%, 70-80%, 80-90%, 90-100%).
- **Visual 3 (Table):** Human Corrections Ledger from `vw_model_performance`:
  - Columns: Model Version, Total Predictions, Flagged Uncertain Count, Human Corrections Count, Approved Retraining Samples.

---

## 7. Publishing & Web App Embedding

1. Click **File -> Publish -> Publish to Power BI** in Power BI Desktop.
2. Select your designated workspace (e.g. `Maharashtra Environmental Analytics`).
3. In Power BI Service, open the report &rarr; click **File -> Embed Report -> Website or Portal**.
4. Copy the secure embed URL or iframe code.
5. In the frontend application at `frontend/src/pages/AdminPowerBIPage.jsx`, you can paste the embed URL to display the interactive Power BI dashboard directly within the administrative portal.
