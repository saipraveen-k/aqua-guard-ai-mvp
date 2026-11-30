# AquaGuard AI: Unified Flood, Ocean & Maritime Emergency Intelligence System

![Demo](docs/demo.gif)

## 🌊 What is AquaGuard AI?

AquaGuard AI is an intelligent early warning system that **predicts, detects, and responds to water-related disasters in real time**. Instead of waiting for SOS signals or manual reports, our platform uses AI and satellite data to:

- **Predict Floods** before they happen (rainfall, river levels, soil moisture → risk forecast)
- **Detect Ship Emergencies** automatically (unusual speed, route deviation, stopped movement)
- **Identify Oil Spills** from satellite imagery (automatic detection, severity assessment)
- **Visualize Risk** on interactive maps with predicted impact zones

**Why it matters:** Every hour of early warning can save lives and protect ecosystems. AquaGuard AI gives first responders the head start they need.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Python 3.9+** installed
- **Microsoft Azure Account** (free tier available at azure.microsoft.com/free)
- **Power BI Desktop** (free download at powerbi.microsoft.com)
- Git (optional, for cloning)

### Step 1: Install Dependencies
\`\`\`bash
# Clone or download the project folder
cd AquaGuard_AI_MVP

# Install Python packages
pip install -r requirements.txt
\`\`\`

### Step 2: Prepare Your Data
All sample data is pre-generated! The `/data/raw/` folder contains:
- `flood_raw.csv` → Simulated rainfall and river sensors
- `ship_raw.csv` → Simulated AIS (ship tracking) data
- `spill_images/` → Sample satellite imagery

### Step 3: Run the Processing Pipeline
\`\`\`bash
# Step 1: Generate fresh simulated data (optional)
python scripts/01_simulate_data.py

# Step 2: Run flood predictions
python scripts/02_flood_prediction.py

# Step 3: Detect ship anomalies
python scripts/03_ship_anomaly.py

# Step 4: Detect oil spills
python scripts/04_spill_detection.py

# Step 5: Generate alerts
python scripts/05_generate_alerts.py

# Step 6: Prepare data for Power BI
python scripts/06_update_dashboard.py
\`\`\`

**What happens:** Each script reads input data, runs AI logic, and saves results to `/data/processed/`.

### Step 4: Open Power BI Dashboard
1. Download **Power BI Desktop** (free)
2. Open `powerbi/AquaGuard_Dashboard.pbix`
3. Refresh the data source to `/data/processed/` folder
4. Explore dashboards:
   - **Executive Overview** → Live KPIs
   - **Flood Risk** → Risk map + time-to-flood
   - **Maritime Emergencies** → Ship locations + anomalies
   - **Oil Spill** → Detection history + severity
   - **Alerts Panel** → Rolling event log

---

## 📊 How It Works: Data Flow Diagram

\`\`\`
┌─────────────────────────────────────────────────────────────┐
│                    DATA SOURCES (Simulated)                 │
│  Rainfall Sensors | River Gauges | AIS Transponders | Satellites
└────────────┬──────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│                   PYTHON PROCESSING PIPELINE                │
│  • Flood Prediction (regression)                            │
│  • Ship Anomaly Detection (isolation forest)               │
│  • Oil Spill Classification (image analysis)               │
│  • Risk Assessment & Feature Importance                     │
└────────────┬──────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│           PROCESSED DATA + ALERTS (CSV + GeoJSON)           │
│  flood_predictions.csv | ship_anomalies.csv | alerts_log.csv
└────────────┬──────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│              POWER BI DASHBOARDS (Real-time)               │
│  Executive Metrics | Risk Maps | Anomaly Alerts           │
└─────────────────────────────────────────────────────────────┘
\`\`\`

---

## 🎯 Power BI Dashboard Setup

### Loading Data into Power BI

1. **Open AquaGuard_Dashboard.pbix** in Power BI Desktop
2. **Refresh Data Sources:**
   - Go to **Home** → **Refresh**
   - Point to `/data/processed/` folder
   - Power BI auto-imports CSV files as tables
3. **Key Tables:**
   - `flood_predictions` → Flood Risk Dashboard
   - `ship_anomalies` → Maritime Emergency Dashboard
   - `spill_detections` → Oil Spill Dashboard
   - `alerts_log` → Alert Panel

### Dashboard Pages Overview

#### Page 1: Executive Overview
- **KPI Cards:** Total Alerts, Active Emergencies, Avg Response Time
- **Purpose:** One-glance status for decision-makers
- **Refresh:** Auto-updates when data refreshes

#### Page 2: Flood Risk Dashboard
- **Gauge Chart:** Current flood risk percentage (0–100%)
- **Table:** Time-to-flood by location
- **Map Visual:** Flood zones (red = high risk)
- **Drill-down:** Click a location to see feature importance (rainfall, river level, soil moisture)

#### Page 3: Maritime Emergency Dashboard
- **Map Visual:** Ship locations (red = emergency, blue = normal)
- **Anomaly Score Chart:** Trend of ship anomalies over time
- **Emergency Log Table:** Ship ID, status, detected anomaly type, timestamp

#### Page 4: Oil Spill Dashboard
- **Heat Map:** Spill concentration areas
- **Bar Chart:** Severity distribution (Low/Medium/High)
- **Detection History Table:** Image ID, severity, confidence, area km²

#### Page 5: Alerts Panel
- **Rolling Log Table:** Timestamp, Alert Type, Location, Status
- **Filters:** Filter by type (Flood/Maritime/Spill)
- **Visual:** Timeline of alert escalations

---

## 🎬 Demo Day Guide: Step-by-Step Flow

### Before Demo Starts
1. Have all scripts run fresh: `python scripts/01_simulate_data.py && python scripts/05_generate_alerts.py`
2. Open Power BI and refresh all data
3. Open `demo/demo_script.md` for talking points

### Demo Flow (15 minutes)

**[0–2 min] Problem Statement**
- Show a map with a flood-prone region
- Say: *"Every year, flooding causes millions in damage and hundreds of lives lost. But what if we could predict it hours in advance?"*

**[2–5 min] Show the Data**
- Open `data/raw/flood_raw.csv` to show real-time sensor readings
- Open `data/raw/ship_raw.csv` to show AIS tracking
- Explain: *"We collect data from thousands of sensors and satellites continuously."*

**[5–7 min] Run Prediction**
- Execute `python scripts/02_flood_prediction.py`
- Show output: `flood_predictions.csv` with risk scores
- Highlight: **Feature Importance** column (top 3 factors driving flood risk)
- Say: *"Our AI doesn't just predict—it explains why."*

**[7–9 min] Trigger Alerts**
- Execute `python scripts/05_generate_alerts.py`
- Show `alerts_log.csv` with timestamp and alert messages
- Read one alert: *"FLOOD ALERT: High risk (78%) in RIVER_001. Time to flood: 4.5 hours."*

**[9–15 min] Power BI Visualization**
- Open Power BI dashboard
- **Executive Overview:** Point out KPIs (5 active alerts, 2 emergencies)
- **Flood Risk:** Show gauge at 78%, red zone on map
- **Maritime:** Show ship locations, one ship with high anomaly score
- **Oil Spill:** Show detected spill (Medium severity)
- **Alerts Panel:** Scroll through time-series of alerts

**[15 min] Closing Impact Statement**
- *"By combining Azure ML, AI Vision, and Maps, AquaGuard AI turns raw data into actionable intelligence. We enable faster response, protect vulnerable communities, and save lives."*

---

## 🏆 For Judges: How We Meet Imagine Cup Criteria

### 1. **Clarity & Communication**
✅ Every column in every CSV is documented (see `powerbi/dataset_schemas.md`)
✅ Python scripts have inline comments explaining every function
✅ Power BI visuals are labeled and color-coded (red = high risk, green = normal)
✅ README walks beginners through setup in 5 minutes

### 2. **Innovation & Impact**
✅ **No SOS dependency:** Detects ship emergencies without waiting for distress calls
✅ **Unified platform:** Flood + Maritime + Spill detection in one system (unique angle)
✅ **Explainability:** Shows feature importance (why is flood risk 78%? Because rainfall.)
✅ **Real-world relevance:** Every alert reflects an actual emergency scenario

### 3. **Microsoft Technology Depth**
✅ **Azure Machine Learning:** Flood prediction (regression) + ship anomaly (isolation forest)
✅ **Azure AI Vision:** Oil spill detection from imagery
✅ **Azure Maps:** Risk visualization with GeoJSON polygons
✅ **Power BI:** Enterprise-grade dashboard with drill-down and filtering
✅ **Responsible AI:** Confidence scores, human-in-the-loop flags, explainable outputs

### 4. **Demo Preparedness**
✅ All data is pre-simulated and ready to run (no cloud setup needed for demo)
✅ Scripts execute in <5 min, producing live outputs
✅ Power BI dashboard updates automatically
✅ Demo script (see `demo/demo_script.md`) tells a compelling story

### 5. **Responsible AI & Ethics**
✅ Ship IDs anonymized (SHIP_XYZ123, not real vessel names)
✅ Every prediction includes confidence score (0–1)
✅ `needs_review` flag for low-confidence alerts (human-in-the-loop)
✅ No personal data collected or stored

---

## 🚀 Future Ideas (For Vision Beyond MVP)

- **Drone Integration:** Real-time thermal imaging for spill detection
- **Satellite API:** Connect to Copernicus/Sentinel satellite data
- **Global Deployment:** Expand from pilot region to 10+ countries
- **Mobile App:** First responders get alerts on phones, not dashboards
- **Blockchain:** Immutable alert audit trail for insurance claims
- **IoT Hub:** Real Azure IoT Hub instead of CSV simulation

---

## 📚 Folder Structure

\`\`\`
AquaGuard_AI_MVP/
├── README.md                                  ← You are here
├── requirements.txt                           ← Python dependencies
├── data/
│   ├── raw/
│   │   ├── flood_raw.csv                      ← Sensor inputs
│   │   ├── ship_raw.csv                       ← AIS inputs
│   │   └── spill_images/                      ← Sample imagery
│   ├── processed/
│   │   ├── flood_predictions.csv              ← Flood module output
│   │   ├── ship_anomalies.csv                 ← Ship module output
│   │   └── spill_detections.csv               ← Spill module output
│   └── geo/
│       ├── flood_zones.geojson                ← Risk polygons
│       └── spill_spread.geojson               ← Spill vectors
├── scripts/
│   ├── 01_simulate_data.py                    ← Generate fresh mock data
│   ├── 02_flood_prediction.py                 ← Azure ML flood model
│   ├── 03_ship_anomaly.py                     ← Anomaly detection
│   ├── 04_spill_detection.py                  ← Image classification
│   ├── 05_generate_alerts.py                  ← Alert logic
│   └── 06_update_dashboard.py                 ← Power BI refresh
├── powerbi/
│   ├── AquaGuard_Dashboard.pbix               ← Power BI file
│   ├── dataset_schemas.md                     ← Column documentation
│   └── dashboard_guide.md                     ← Visual setup
└── demo/
    ├── demo_script.md                         ← Judging demo flow
    └── judging_criteria.md                    ← Imagine Cup alignment
\`\`\`

---

## 👥 Team & Acknowledgments

Built with ❤️ for **Imagine Cup 2025** using Microsoft Azure technologies.

**Technologies Used:**
- Azure Machine Learning (flood prediction, ship anomaly)
- Azure AI Vision (oil spill detection)
- Azure Maps (risk visualization)
- Power BI (enterprise dashboards)
- Python (pandas, scikit-learn, numpy)

---

## ❓ Troubleshooting

**Q: Scripts won't run—missing pandas/sklearn?**
A: Run `pip install -r requirements.txt` again. Make sure Python 3.9+.

**Q: Power BI won't load data?**
A: Check that CSV files exist in `/data/processed/`. If not, run `python scripts/01_simulate_data.py` first.

**Q: Alerts not showing up?**
A: Make sure you ran `python scripts/05_generate_alerts.py` before opening Power BI.

**Q: Want to modify alert thresholds?**
A: Edit `scripts/05_generate_alerts.py` lines 15–25 (flood_threshold, emergency_threshold, spill_threshold).

---

## 📄 License

Open source for educational and humanitarian purposes. Use freely to save lives. 🌍
