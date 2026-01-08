# Power BI Dataset Schemas - AquaGuard AI

## Overview
This document describes all datasets available in Power BI for AquaGuard AI dashboards.
Use these column definitions when creating visualizations and filters.

---

## 1. Flood Predictions Dataset

**File:** `data/processed/flood_predictions.csv`
**Rows:** ~100 (real-time updates hourly)
**Primary Key:** location_id + timestamp

### Columns

| Column Name | Data Type | Range/Values | Description |
|---|---|---|---|
| `timestamp` | DateTime | YYYY-MM-DD HH:MM:SS | Data collection time |
| `location_id` | Text | RIVER_001–RIVER_005 | Sensor location ID (anonymized) |
| `rainfall_mm` | Decimal | 0–100 | Rainfall in past 24 hours (mm) |
| `river_level_m` | Decimal | 0–6 | Current river level (meters) |
| `soil_moisture_pct` | Decimal | 0–100 | Soil moisture percentage |
| `flood_risk_pct` | Decimal | 0–100 | **Predicted flood risk percentage** |
| `expected_time_to_flood_hr` | Decimal | 0–48 | Hours until flooding expected |
| `risk_level` | Text | Low / Medium / High | Risk categorization (for gauges) |
| `confidence_score` | Decimal | 0–1 | Model confidence (0.5–1.0) |
| `top_3_contributing_factors` | Text | e.g., "rainfall_mm=45.2 + ..." | Explainability: top factors |
| `needs_review` | Text | Yes / No | Responsible AI flag (low confidence) |

### Visualization Tips
- **Gauge Chart:** Use `flood_risk_pct` with thresholds (0=green, 70=yellow, 85=red)
- **Map:** Plot `location_id` and color by `risk_level`
- **Table:** Show locations with risk>70%, sort by time_to_flood ascending
- **Explainability Card:** Display `top_3_contributing_factors` on hover

---

## 2. Ship Anomalies Dataset

**File:** `data/processed/ship_anomalies.csv`
**Rows:** ~50 (real-time updates every 5 min)
**Primary Key:** ship_id + timestamp

### Columns

| Column Name | Data Type | Range/Values | Description |
|---|---|---|---|
| `ship_id` | Text | SHIP_A001–SHIP_Z050 | Anonymized vessel ID |
| `timestamp` | DateTime | YYYY-MM-DD HH:MM:SS | AIS update time |
| `lat` | Decimal | 30–40 | Latitude (° N) |
| `lon` | Decimal | -125–-110 | Longitude (° W) |
| `speed_knots` | Decimal | 0–25 | Speed (knots) |
| `heading` | Decimal | 0–360 | Direction (degrees) |
| `speed_change_pct` | Decimal | -100–100 | Speed change vs. previous reading |
| `distance_from_prev_km` | Decimal | 0–100 | Distance from previous position (km) |
| `anomaly_score` | Decimal | 0–100 | **Isolation forest anomaly score** |
| `emergency_status` | Text | Normal / Emergency | Alert trigger flag |
| `detected_anomaly` | Text | Speed Drop / Route Deviation / Stopped Movement / Unusual Pattern / None | Type of anomaly |
| `confidence_score` | Decimal | 0–1 | Confidence in emergency detection |
| `needs_review` | Text | Yes / No | Human-in-the-loop flag |

### Visualization Tips
- **Map Visual:** Plot ship positions (lat/lon), color by emergency_status (red=emergency, blue=normal)
- **Line Chart:** Track anomaly_score over time for each ship
- **Table:** Show emergency_status=Emergency, sort by anomaly_score descending
- **KPI Card:** Count emergency_status="Emergency" for live tally

---

## 3. Oil Spill Detections Dataset

**File:** `data/processed/spill_detections.csv`
**Rows:** ~20 (new detections as satellite images arrive)
**Primary Key:** image_id

### Columns

| Column Name | Data Type | Range/Values | Description |
|---|---|---|---|
| `image_id` | Text | spill_001.jpg–spill_020.jpg | Satellite image filename |
| `timestamp` | DateTime | YYYY-MM-DD HH:MM:SS | Detection time |
| `lat` | Decimal | 30–40 | Spill latitude (° N) |
| `lon` | Decimal | -125–-110 | Spill longitude (° W) |
| `spill_detected` | Text | Yes / No | **Detection result** |
| `severity` | Text | Low / Medium / High / None | Severity level |
| `area_km2` | Decimal | 0–150 | Estimated spill area (km²) |
| `confidence` | Decimal | 0–1 | Model confidence (0.7–1.0) |
| `environmental_impact` | Text | Critical / Moderate / Minor / None | Impact narrative |
| `needs_review` | Text | Yes / No | Low-confidence detections |
| `api_model` | Text | AzureVisionCustom-Spill-v2.0 | Model version (for traceability) |

### Visualization Tips
- **Heat Map:** Use lat/lon with area_km2 as intensity
- **Bar Chart:** Count by severity for detected spills (spill_detected="Yes")
- **Scatter Plot:** area_km2 vs. confidence, color by severity
- **Table:** Show detected spills, sort by severity and time
- **Card:** Display total spill area (sum of area_km2) as environmental KPI

---

## 4. Alerts Log Dataset

**File:** `data/processed/alerts_log.csv`
**Rows:** ~30–50 (grows as events occur)
**Primary Key:** alert_id

### Columns

| Column Name | Data Type | Range/Values | Description |
|---|---|---|---|
| `alert_id` | Text | FLD_1001, MAR_1002, SPI_1003, ... | Unique alert identifier |
| `timestamp` | DateTime | YYYY-MM-DD HH:MM:SS | When alert was triggered |
| `alert_type` | Text | Flood Risk / Maritime Emergency / Oil Spill | Category |
| `severity` | Text | Critical / High / Medium / Low | Severity level |
| `location` | Text | RIVER_001 or lat,lon format | Alert location |
| `status` | Text | CRITICAL / URGENT / ACTIVE / MONITOR | Escalation status |
| `message` | Text | (Long text) | Human-readable alert description |
| `confidence` | Decimal | 0–1 | Confidence in alert accuracy |
| `needs_review` | Text | Yes / No | Requires human review? |

### Visualization Tips
- **Timeline Visual:** Plot timestamp on X-axis, colored by alert_type or severity
- **Table (Alerts Panel):** Display all columns sorted by timestamp (newest first)
- **Filter Buttons:** Add slicers for alert_type and severity
- **KPI Card:** Count status="CRITICAL" for active critical alerts
- **Trend Chart:** Count alerts per hour/day to show event clustering

---

## 5. Summary Datasets (Aggregated for Performance)

### Flood Summary
**File:** `data/processed/flood_summary.csv`
- One row per location (latest status)
- Use for **Flood Risk Dashboard** drill-down

### Ship Summary  
**File:** `data/processed/ship_summary.csv`
- One row per ship (latest position)
- Use for **Maritime Emergency Dashboard** map

### Active Spills Summary
**File:** `data/processed/active_spills_summary.csv`
- Only rows where spill_detected="Yes"
- Use for **Oil Spill Dashboard** focus

### Alerts Timeline
**File:** `data/processed/alerts_timeline.csv`
- All alerts with formatted timestamps
- Use for **Alerts Panel** rolling log

---

## 6. KPIs Dataset

**File:** `data/processed/kpis.json`

Key metrics for Executive Dashboard:
\`\`\`json
{
  "total_alerts": 42,
  "active_emergencies": 5,
  "avg_response_time_min": 34.5,
  "locations_at_risk": 3,
  "last_update": "2025-01-15 14:32:00"
}
\`\`\`

---

## Data Refresh Strategy

**Recommended Refresh Schedule:**
- **Flood & Ship Data:** Every 5 minutes (high-velocity streams)
- **Spill Data:** Every 30 minutes (satellite imagery arrives less frequently)
- **Alerts:** Real-time on data change
- **KPIs:** Every minute (calculated from above)

**How to Set Up Refresh in Power BI:**
1. Home → Refresh Settings
2. For each dataset, set schedule (e.g., 5 min interval)
3. Enable "Refresh on open"
4. Set retry logic for failed refreshes

---

## Responsible AI Columns (Transparency)

These columns appear in **all** datasets to meet Imagine Cup Responsible AI criteria:

- `confidence_score`: How sure are we? (0–1 range)
- `needs_review`: Should a human verify this alert?
- `top_3_contributing_factors` (flood) / `detected_anomaly` (ship) / `environmental_impact` (spill): Explainability

**On Dashboards:**
- Show confidence as a visual indicator (confidence ≥ 0.85 = green, 0.65–0.85 = yellow, < 0.65 = red)
- Highlight `needs_review="Yes"` records with warning icons
- Include explainability columns in detail tables (drill-down)

---

## Column Naming Convention

- **Input columns** (raw measurements): `rainfall_mm`, `speed_knots`, `area_km2` (units explicit)
- **Output columns** (predictions): `flood_risk_pct`, `anomaly_score`, `confidence_score`
- **Status columns**: use title case (`Normal`, `Emergency`, `Yes`, `No`)
- **Timestamps**: ISO format (`YYYY-MM-DD HH:MM:SS`)
- **Geographic**: `lat`, `lon` in decimal degrees

---

## Troubleshooting Data Load in Power BI

| Issue | Solution |
|---|---|
| CSV columns not recognized | Check delimiter (should be comma), ensure header row exists |
| Timestamps show as text | Set column type to DateTime in Power BI |
| Confidence scores in wrong range | Verify they're Decimal type, range 0–1 |
| Location IDs as numbers | Set ship_id, location_id, image_id as Text type |
| Geographic columns not plotting | Ensure lat/lon are Decimal, enable "Data category: Latitude/Longitude" |

---

**Last Updated:** 2025-01-15
**Next Review:** When new data fields are added to scripts
