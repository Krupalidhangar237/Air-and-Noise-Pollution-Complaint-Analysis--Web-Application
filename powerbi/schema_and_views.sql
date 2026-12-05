-- =============================================================================
-- MAHARASHTRA AIR & NOISE POLLUTION COMPLAINT MANAGEMENT SYSTEM
-- Power BI Reporting Schema & Analytical Views (PostgreSQL)
-- Database: pollution_db
-- =============================================================================

-- Drop existing views if updating schema
DROP VIEW IF EXISTS vw_monthly_trends CASCADE;
DROP VIEW IF EXISTS vw_model_performance CASCADE;
DROP VIEW IF EXISTS vw_department_workload CASCADE;
DROP VIEW IF EXISTS vw_district_hotspots CASCADE;
DROP VIEW IF EXISTS vw_complaint_analytics CASCADE;

-- -----------------------------------------------------------------------------
-- 1. Detailed Complaint Analytical Grain View (Primary Fact Table)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_complaint_analytics AS
SELECT
    c.id AS complaint_db_id,
    c.complaint_number AS complaint_id,
    c.created_at AS submission_timestamp,
    CAST(c.created_at AS DATE) AS submission_date,
    TO_CHAR(c.created_at, 'YYYY-MM') AS submission_year_month,
    TO_CHAR(c.created_at, 'Month') AS submission_month_name,
    EXTRACT(YEAR FROM c.created_at) AS submission_year,
    EXTRACT(QUARTER FROM c.created_at) AS submission_quarter,
    EXTRACT(DOW FROM c.created_at) AS day_of_week_num,
    TO_CHAR(c.created_at, 'Day') AS day_of_week_name,
    c.status AS lifecycle_status,
    c.district AS administrative_district,
    c.city AS locality,
    c.landmark AS landmark,
    c.latitude AS exact_latitude,
    c.longitude AS exact_longitude,
    c.suggested_priority AS algorithmic_priority,
    COALESCE(c.priority_override, c.suggested_priority) AS effective_priority,
    CASE WHEN c.priority_override IS NOT NULL THEN TRUE ELSE FALSE END AS is_priority_overridden,
    c.priority_override_reason,
    c.is_duplicate_flag AS is_spatial_cluster_duplicate,
    c.is_resolved_by_admin AS resolved_by_authority,
    c.is_confirmed_by_citizen AS confirmed_by_citizen,
    c.citizen_feedback_text,
    c.rejection_reason,
    
    -- Machine Learning Predictions
    mp.predicted_type AS pollution_type,
    mp.predicted_category AS source_category,
    mp.predicted_severity AS environmental_severity,
    mp.type_confidence AS type_confidence_score,
    mp.category_confidence AS category_confidence_score,
    mp.severity_confidence AS severity_confidence_score,
    ROUND(CAST(mp.category_confidence * 100 AS NUMERIC), 1) AS category_confidence_pct,
    mp.requires_manual_review AS is_flagged_uncertain,
    mp.model_version AS ml_model_version,
    
    -- Assigned Department
    d.id AS department_id,
    COALESCE(d.name, 'Unassigned / Pending Dispatch') AS assigned_department_name,
    COALESCE(d.code, 'NONE') AS department_code,
    COALESCE(d.jurisdiction_level, 'Unassigned') AS department_jurisdiction_level,
    d.handles_air AS dept_handles_air,
    d.handles_noise AS dept_handles_noise

FROM complaints c
LEFT JOIN ml_predictions mp ON c.id = mp.complaint_id
LEFT JOIN departments d ON c.assigned_department_id = d.id;

COMMENT ON VIEW vw_complaint_analytics IS 'Primary analytical fact view for Power BI grievance reporting and drillthrough.';

-- -----------------------------------------------------------------------------
-- 2. District-Level Aggregation & Hotspot View
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_district_hotspots AS
SELECT
    c.district,
    COUNT(c.id) AS total_complaints,
    COUNT(CASE WHEN mp.predicted_type = 'Air' THEN 1 END) AS air_complaints,
    COUNT(CASE WHEN mp.predicted_type = 'Noise' THEN 1 END) AS noise_complaints,
    COUNT(CASE WHEN mp.predicted_severity = 'High' THEN 1 END) AS high_severity_complaints,
    COUNT(CASE WHEN mp.predicted_severity = 'Medium' THEN 1 END) AS medium_severity_complaints,
    COUNT(CASE WHEN mp.predicted_severity = 'Low' THEN 1 END) AS low_severity_complaints,
    COUNT(CASE WHEN c.status = 'Resolved' THEN 1 END) AS resolved_complaints,
    COUNT(CASE WHEN c.status IN ('Submitted', 'Under Review', 'In Progress') THEN 1 END) AS pending_action_cases,
    COUNT(CASE WHEN c.status = 'Rejected' THEN 1 END) AS rejected_cases,
    COUNT(CASE WHEN c.is_duplicate_flag = TRUE THEN 1 END) AS duplicate_cluster_cases,
    COUNT(CASE WHEN mp.requires_manual_review = TRUE THEN 1 END) AS uncertain_predictions_count,
    ROUND(
        CAST(COUNT(CASE WHEN c.status = 'Resolved' THEN 1 END) * 100.0 / NULLIF(COUNT(c.id), 0) AS NUMERIC),
        2
    ) AS resolution_rate_pct,
    ROUND(AVG(c.latitude), 4) AS centroid_latitude,
    ROUND(AVG(c.longitude), 4) AS centroid_longitude
FROM complaints c
LEFT JOIN ml_predictions mp ON c.id = mp.complaint_id
GROUP BY c.district;

COMMENT ON VIEW vw_district_hotspots IS 'Aggregated district KPI summary for geographic maps and choropleths.';

-- -----------------------------------------------------------------------------
-- 3. Departmental Workload & Operational SLA View
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_department_workload AS
SELECT
    COALESCE(d.name, 'Unassigned Authority') AS department_name,
    COALESCE(d.code, 'UNASSIGNED') AS department_code,
    COALESCE(d.district, 'Statewide') AS operational_district,
    COALESCE(d.jurisdiction_level, 'N/A') AS jurisdiction_level,
    d.is_active AS is_department_active,
    COUNT(c.id) AS total_routed_cases,
    COUNT(CASE WHEN c.status = 'In Progress' THEN 1 END) AS in_field_investigation_cases,
    COUNT(CASE WHEN c.status IN ('Submitted', 'Under Review') THEN 1 END) AS backlog_triage_cases,
    COUNT(CASE WHEN c.status = 'Resolved' THEN 1 END) AS resolved_cases,
    COUNT(CASE WHEN c.status = 'Rejected' THEN 1 END) AS non_actionable_rejected_cases,
    COUNT(CASE WHEN c.is_confirmed_by_citizen = TRUE THEN 1 END) AS citizen_confirmed_resolved,
    COUNT(CASE WHEN c.is_confirmed_by_citizen = FALSE THEN 1 END) AS citizen_disputed_reopened,
    ROUND(
        CAST(COUNT(CASE WHEN c.status = 'Resolved' THEN 1 END) * 100.0 / NULLIF(COUNT(c.id), 0) AS NUMERIC),
        2
    ) AS operational_clearance_rate_pct
FROM departments d
LEFT JOIN complaints c ON d.id = c.assigned_department_id
GROUP BY d.id, d.name, d.code, d.district, d.jurisdiction_level, d.is_active;

COMMENT ON VIEW vw_department_workload IS 'Departmental load balancing and citizen satisfaction metrics for municipal executives.';

-- -----------------------------------------------------------------------------
-- 4. Machine Learning Model Governance & Retraining Audit View
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_model_performance AS
SELECT
    mp.model_version,
    COUNT(mp.id) AS total_predictions_served,
    COUNT(CASE WHEN mp.requires_manual_review = TRUE THEN 1 END) AS flagged_uncertain_count,
    ROUND(
        CAST(COUNT(CASE WHEN mp.requires_manual_review = TRUE THEN 1 END) * 100.0 / NULLIF(COUNT(mp.id), 0) AS NUMERIC),
        2
    ) AS uncertainty_rate_pct,
    ROUND(AVG(mp.type_confidence), 4) AS avg_type_confidence,
    ROUND(AVG(mp.category_confidence), 4) AS avg_category_confidence,
    ROUND(AVG(mp.severity_confidence), 4) AS avg_severity_confidence,
    COUNT(mc.id) AS total_human_corrections,
    COUNT(CASE WHEN mc.is_approved_for_retraining = TRUE THEN 1 END) AS certified_retraining_samples
FROM ml_predictions mp
LEFT JOIN ml_corrections mc ON mp.complaint_id = mc.complaint_id
GROUP BY mp.model_version;

COMMENT ON VIEW vw_model_performance IS 'Governance telemetry for tracking ML model drift, human corrections, and retraining queues.';

-- -----------------------------------------------------------------------------
-- 5. Monthly Geospatial Trend Time-Series View
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_monthly_trends AS
SELECT
    TO_CHAR(c.created_at, 'YYYY-MM') AS year_month,
    c.district,
    COUNT(c.id) AS total_complaints,
    COUNT(CASE WHEN mp.predicted_type = 'Air' THEN 1 END) AS air_complaints,
    COUNT(CASE WHEN mp.predicted_type = 'Noise' THEN 1 END) AS noise_complaints,
    COUNT(CASE WHEN mp.predicted_severity = 'High' THEN 1 END) AS high_severity_complaints,
    COUNT(CASE WHEN c.status = 'Resolved' THEN 1 END) AS resolved_complaints
FROM complaints c
LEFT JOIN ml_predictions mp ON c.id = mp.complaint_id
GROUP BY TO_CHAR(c.created_at, 'YYYY-MM'), c.district
ORDER BY year_month DESC, total_complaints DESC;

COMMENT ON VIEW vw_monthly_trends IS 'Temporal time series view for monthly trend line charts and seasonal pattern detection.';
