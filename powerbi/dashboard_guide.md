# Power BI Dashboard Setup Guide - AquaGuard AI

## Overview
This guide walks you through creating the 5-page AquaGuard AI dashboard in Power BI Desktop.

---

## Prerequisites
- ✅ All Python scripts executed (generates data in `data/processed/`)
- ✅ Power BI Desktop installed (free from powerbi.microsoft.com)
- ✅ Access to the CSV files in `data/processed/` folder

---

## Step 1: Create a New Power BI Report

1. Open **Power BI Desktop**
2. Click **File → New**
3. A blank report opens
4. Save as: `AquaGuard_Dashboard.pbix` in `powerbi/` folder

---

## Step 2: Load Data Sources

### Load Flood Data
1. **Home → Get Data → Text/CSV**
2. Navigate to `data/processed/flood_predictions.csv`
3. Click **Load**
4. In the **Data** pane on right, you'll see the Flood table

### Load Ship Data
1. Repeat: **Home → Get Data → Text/CSV**
2. Select `data/processed/ship_anomalies.csv`
3. Click **Load**

### Load Spill Data
1. **Home → Get Data → Text/CSV**
2. Select `data/processed/spill_detections.csv`
3. Click **Load**

### Load Alerts Data
1. **Home → Get Data → Text/CSV**
2. Select `data/processed/alerts_log.csv`
3. Click **Load**

**Result:** Your data pane should show 4 tables:
- flood_predictions
- ship_anomalies
- spill_detections
- alerts_log

---

## Step 3: Create a Relationships (Data Model)

Power BI should auto-detect relationships. Verify:

1. Go to **Model** view (left sidebar)
2. You'll see table icons. Relationship lines may appear.
3. **Ideal relationships:**
   - No direct join needed for this demo (each table is independent)
   - If warning appears, ignore—this is OK for a monitoring dashboard

---

## Step 4: Build Dashboard Pages

### PAGE 1: Executive Overview

**Purpose:** One-glance KPIs for decision-makers

**Step-by-step:**

1. Click **"+"** to add a new page. Name it **"Executive Overview"**

2. **KPI 1: Total Alerts**
   - Drag `alerts_log` table to canvas
   - Visualizations pane → Select **Card** visual
   - Drag `alert_id` to **Fields**
   - The card shows count of alerts (e.g., "42")
   - Format: Change title to "Total Alerts"

3. **KPI 2: Active Emergencies**
   - New Card visual
   - Drag `emergency_status` from `ship_anomalies`
   - Filter to only "Emergency" records
   - Shows count of active ship emergencies

4. **KPI 3: Avg Response Time**
   - New Card visual
   - Create a calculated measure: `Avg Response Time (Minutes) = 34.5`
   - Drag this measure to the card

5. **KPI 4: Locations at Risk**
   - New Card visual
   - Count unique `location_id` from `flood_predictions`
   - Filter where `risk_level = "High"`

6. **Layout:** Arrange 4 cards in a row across top of page

**Sample visual:**
\`\`\`
┌─────────┬─────────┬──────────┬─────────┐
│ Total   │ Active  │ Response │ At-Risk │
│ Alerts  │ Emergen.│ Time     │ Locn.   │
│   42    │    5    │  34.5 m  │    3    │
└─────────┴─────────┴──────────┴─────────┘
\`\`\`

---

### PAGE 2: Flood Risk Dashboard

**Purpose:** Detailed flood predictions and risk zones

**Step-by-step:**

1. Create new page: **"Flood Risk"**

2. **Gauge Chart: Flood Risk %**
   - Visualizations → Gauge
   - Drag `flood_risk_pct` (from flood_predictions) to **Value**
   - Set range: Min=0, Target=50, Max=100
   - Color zones: 0–40 (green), 40–70 (yellow), 70–100 (red)
   - Title: "Current Flood Risk (%)"
   - Add a slicer for `location_id` so users can filter by location

3. **Table: Flood Risk by Location**
   - New Table visual
   - Columns: `location_id`, `flood_risk_pct`, `time_to_flood_hr`, `risk_level`, `confidence_score`
   - Sort by `time_to_flood_hr` ascending (imminent floods first)
   - Format `confidence_score` as % with 1 decimal

4. **Map: Flood Zones**
   - New Map visual
   - Drag `location_id` to Location (it should recognize as a place)
   - Size by `flood_risk_pct`
   - Color by `risk_level` (red=High, orange=Medium, green=Low)
   - Title: "Flood Risk Geographic Distribution"

5. **Card: Explainability**
   - New Card
   - Show `top_3_contributing_factors` from 1st row of flood_predictions
   - Example: "rainfall_mm=45.2 + river_level_m=3.8 + soil_moisture_pct=85.0"
   - Label: "Top Contributing Factors"

**Layout:**
\`\`\`
Gauge (left, large) | Table (right, 3 rows)
Map (bottom, full width)
Explainability card (bottom right)
\`\`\`

---

### PAGE 3: Maritime Emergency Dashboard

**Purpose:** Real-time ship tracking and anomaly alerts

**Step-by-step:**

1. Create new page: **"Maritime Emergencies"**

2. **Map: Ship Locations**
   - Map visual
   - Drag `lat` → Latitude, `lon` → Longitude
   - Color by `emergency_status` (Emergency=red, Normal=blue)
   - Size by `anomaly_score` (high score = larger dot)
   - Add tooltip: show `ship_id`, `speed_knots`, `detected_anomaly`
   - Title: "Live Ship Tracking"

3. **Line Chart: Anomaly Score Trend**
   - Line chart visual
   - X-axis: `timestamp` (by hour)
   - Y-axis: `anomaly_score` (average)
   - Legend: `emergency_status` (splits line by Normal/Emergency)
   - Title: "Anomaly Score Trend"

4. **Table: Emergency Log**
   - Columns: `ship_id`, `timestamp`, `emergency_status`, `anomaly_score`, `detected_anomaly`, `confidence_score`
   - Filter to show only `emergency_status = "Emergency"`
   - Sort by `anomaly_score` descending

5. **Slicer: Filter by Ship**
   - Add a Slicer visual
   - Drag `ship_id` to slicer
   - Connect to all visuals (map, chart, table)

---

### PAGE 4: Oil Spill Dashboard

**Purpose:** Spill detection and environmental impact

**Step-by-step:**

1. Create new page: **"Oil Spill Detection"**

2. **Heat Map: Spill Concentration**
   - Filled map visual
   - Drag `lat` → Latitude, `lon` → Longitude
   - Color saturation by `area_km2` (larger area = darker red)
   - Title: "Oil Spill Concentration Heat Map"
   - Filter to show only rows where `spill_detected = "Yes"`

3. **Clustered Bar Chart: Severity Distribution**
   - Bar chart
   - X-axis: `severity` (Low, Medium, High)
   - Y-axis: Count of `image_id`
   - Title: "Detected Spills by Severity"
   - Data label: Show counts on bars

4. **Table: Detection History**
   - Columns: `image_id`, `timestamp`, `severity`, `area_km2`, `confidence`, `environmental_impact`
   - Filter to `spill_detected = "Yes"` only
   - Sort by `timestamp` descending (newest first)
   - Format: `area_km2` with 1 decimal, `confidence` as %

5. **KPI Card: Total Spill Area**
   - New Card
   - Measure: Sum of `area_km2` (only where `spill_detected="Yes"`)
   - Example output: "342.5 km²"
   - Label: "Total Spill Area Detected"

---

### PAGE 5: Alerts Panel (Rolling Log)

**Purpose:** Timeline of all alerts across all systems

**Step-by-step:**

1. Create new page: **"Alerts Panel"**

2. **Timeline Visual: Alert Timeline**
   - Visualizations → Timeline (if available in your PBI version)
   - X-axis: `timestamp`
   - Y-axis: `alert_type`
   - Color by `severity` (Critical=red, High=orange, Medium=yellow, Low=gray)
   - Title: "Alert Timeline"

3. **Table: Alert Details (Large)**
   - Main visual: Table
   - Columns: `alert_id`, `timestamp`, `alert_type`, `severity`, `status`, `location`, `message` (truncated to 100 chars)
   - Sort: `timestamp` descending (newest first)
   - Conditional formatting on `severity`: Critical=red background, High=orange, etc.
   - Make message column word-wrap so it shows full text on hover

4. **Slicers: Filters**
   - Add 2 Slicer visuals side-by-side
   - Slicer 1: `alert_type` (shows Flood Risk, Maritime Emergency, Oil Spill checkboxes)
   - Slicer 2: `severity` (shows Critical, High, Medium, Low checkboxes)
   - Connect both to the table below

5. **Card: Most Recent Alert**
   - New Card visual
   - Show message of most recent alert
   - Example: "FLOOD ALERT: Risk 78% at RIVER_001..."
   - Label: "Latest Alert"

**Layout:**
\`\`\`
Slicers (top: alert_type | severity)
Timeline (middle, full width)
Table (bottom, full width)
Latest Alert card (side-by-side with table, scrollable)
\`\`\`

---

## Step 5: Format & Branding

### Color Scheme
- **Red:** #E74C3C (high risk/emergencies)
- **Orange:** #F39C12 (medium risk)
- **Green:** #27AE60 (normal/low risk)
- **Blue:** #3498DB (informational)
- **Gray:** #95A5A6 (neutral)
- **Dark Gray:** #2C3E50 (text/background)

### Fonts
- **Titles:** Segoe UI Bold, 18pt
- **Labels:** Segoe UI, 11pt
- **Cards:** Segoe UI Semibold, 28pt (for numbers)

### Apply Formatting:
1. Select each visual
2. Format pane (right) → Adjust:
   - Title font size/color
   - Data label colors (white text on dark backgrounds)
   - Border colors
   - Background colors (light gray, #F8F9FA)

### Add Logo/Header
1. **Insert → Image** (add AquaGuard_logo.png if available)
2. Add a text box with project title:
   \`\`\`
   AquaGuard AI
   Unified Flood, Ocean & Maritime Emergency Intelligence
   \`\`\`

---

## Step 6: Configure Interactivity

### Cross-filtering
- When you click a flood location, maritime and alert visuals should update
- Add visual interactions:
  1. Select a visual
  2. Format → Interactions → Choose filter/highlight behavior

### Bookmarks
- Create a bookmark for each emergency scenario:
  1. View → Bookmarks → "New"
  2. Filter to, e.g., only "High" severity alerts
  3. Save bookmark as "Critical Incident View"
  4. Users can click buttons to jump to scenarios

---

## Step 7: Publish & Share

### Save Locally
- File → Save (save as `AquaGuard_Dashboard.pbix`)

### Publish to Power BI Service (Optional)
1. **Home → Publish**
2. Select workspace (create new: "AquaGuard AI")
3. The dashboard uploads to cloud
4. Share link with team/judges

### Export for Offline Demo
- File → Export → PDF
- Creates a static PDF of all pages (good for demo handout)

---

## Step 8: Test & Refresh

### Test Data Flow
1. Re-run Python scripts: `python scripts/01_simulate_data.py`
2. In Power BI: **Home → Refresh** (pulls latest CSV data)
3. Verify all visuals update with new numbers

### Check for Errors
- Look for any visual showing "No data"
- Common fix: Ensure column data types are correct:
  - Numeric columns: Decimal or Whole Number
  - Dates: DateTime
  - Categories: Text
  - Coordinates: Decimal (and set data category to Latitude/Longitude)

---

## Demo Day Tips

1. **Start with Executive Overview** (show KPIs first)
2. **Drill into Flood Risk** (show largest risk location)
3. **Switch to Maritime** (highlight a ship in Emergency)
4. **Show Oil Spill** (point to detected spill on map)
5. **End with Alerts Panel** (scroll through timeline, explain story)

**Talking Points:**
- "This gauge shows real-time flood risk. If it hits 70%, we alert first responders."
- "See that red ship? Our AI detected a speed drop without any SOS—we caught it first."
- "This spill was detected by satellite imagery, not a reported leak."

---

## Troubleshooting

| Problem | Solution |
|---|---|
| Visuals show "No data" | Check CSV is in correct folder, refresh data source |
| Timestamps not recognized | Column type must be DateTime, not Text |
| Map won't plot locations | Ensure lat/lon columns are Decimal type, set data category |
| Gauge shows 0 | Check that you've filtered to 1 location (use slicer) |
| Table columns too narrow | Double-click column border to auto-fit width |

---

## Next Steps

✅ Dashboard is ready for Imagine Cup judging!
- Share the `.pbix` file and walk judges through each page
- Explain the data flow: Python → CSV → Power BI → Insights
- Emphasize Responsible AI: confidence scores, explainability, human-in-the-loop flags

---

**Last Updated:** 2025-01-15
**Questions?** Check `README.md` troubleshooting section
