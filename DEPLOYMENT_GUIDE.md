# AquaGuard AI - Deployment & Rollout Guide

## For Operations & First Responders

This guide explains how to deploy AquaGuard AI in your region and integrate it with existing emergency response systems.

---

## Phase 1: Local Setup (For Demo / Proof of Concept)

### 1.1 System Requirements
- **Hardware:** PC or laptop (Windows/Mac/Linux), 4GB RAM minimum
- **Software:** Python 3.9+, Power BI Desktop (free), Excel/CSV viewer
- **Internet:** Minimal (data refresh can be scheduled offline)
- **Storage:** 500MB for data + models

### 1.2 Installation Steps
1. Download the AquaGuard_AI_MVP folder
2. Run: `pip install -r requirements.txt` (one-time setup)
3. Run: `python scripts/01_simulate_data.py` (generates test data)
4. Open Power BI: `powerbi/AquaGuard_Dashboard.pbix`
5. Refresh data (Home → Refresh)
6. Dashboard loads with live simulated data

**Time to operational:** 10 minutes

---

## Phase 2: Integration with Real Data Sources

### 2.1 Data Source Connectors

#### Flood Data Sources
| Source | Setup Effort | Data Delay | Coverage |
|---|---|---|---|
| **Government weather APIs** | Low (REST) | Real-time | National |
| **USGS river gauge network** | Low (API) | Real-time | US/Global |
| **Local IoT sensors** | Medium (requires hardware) | Real-time | Regional |
| **Climate datasets (NOAA, Copernicus)** | Medium (download daily) | 1 day | Global |

**Recommended for MVP:** USGS API (free, reliable, global data)

#### Maritime Data Sources
| Source | Setup Effort | Data Delay | Coverage |
|---|---|---|---|
| **AIS feeds (MarineTraffic, etc)** | Low (API key) | Real-time | Global 95% coverage |
| **NOAA nautical databases** | Low (download) | Daily | US coastal |
| **Regional coast guards** | High (custom integration) | Real-time | Regional only |

**Recommended for MVP:** MarineTraffic API (free tier: 1000 ship positions/day)

#### Spill Data Sources
| Source | Setup Effort | Data Delay | Coverage |
|---|---|---|---|
| **Copernicus Sentinel-1 (free satellite)** | Medium (ESA account) | Daily or weekly | Global |
| **Planet Labs imagery** | Low (API) | Daily | Global (paid) |
| **NOAA satellite feeds** | Low (FTP) | Daily | US/coasts |

**Recommended for MVP:** Sentinel-1 SAR (free, cloud-piercing, good for ocean)

### 2.2 Data Integration Template

Create a new script `scripts/07_ingest_real_data.py`:

\`\`\`python
# Pseudocode template
import requests
import pandas as pd

def fetch_usgs_flood_data():
    """Get real USGS river data"""
    url = "https://waterservices.usgs.gov/nwis/dv?sites=SITE_ID&parameterCd=00060&format=json"
    response = requests.get(url)
    # Parse JSON, convert to CSV, append to data/raw/flood_raw.csv
    return df

def fetch_ais_ship_data():
    """Get real AIS ship positions from API"""
    api_key = os.environ["MARINETRAFFIC_API_KEY"]
    url = f"https://api.marinetraffic.com/v5/vesseldata?apikey={api_key}&mmsi=SHIP_IDS"
    response = requests.get(url)
    # Parse JSON, standardize to our schema, append to data/raw/ship_raw.csv
    return df

def fetch_satellite_imagery():
    """Get Sentinel-1 or Planet imagery"""
    # Download GeoTIFF from Copernicus/Planet
    # Pass to Azure AI Vision for oil spill detection
    # Save results to data/processed/spill_detections.csv
    return df

if __name__ == "__main__":
    print("[v0] Fetching real flood data...")
    flood_df = fetch_usgs_flood_data()
    
    print("[v0] Fetching real AIS ship data...")
    ship_df = fetch_ais_ship_data()
    
    print("[v0] Fetching satellite imagery...")
    spill_df = fetch_satellite_imagery()
    
    # Append to existing data
    # Re-run prediction pipeline
\`\`\`

---

## Phase 3: Cloud Deployment (Azure)

### 3.1 Recommended Architecture

\`\`\`
Real Data Sources → Azure IoT Hub
                 ↓
            Azure Stream Analytics (real-time aggregation)
                 ↓
    ┌─────────────┬──────────────┬─────────────┐
    ↓             ↓              ↓             ↓
Azure ML      Azure Vision   Azure Maps   Azure SQL DB
(Flood)       (Spill)        (Viz)        (Storage)
    │             │              │             │
    └─────────────┴──────────────┴─────────────┘
                 ↓
            Power BI Service
                 ↓
        Mobile App + Web Portal
\`\`\`

### 3.2 Deployment Steps

1. **Create Azure Resources:**
   \`\`\`bash
   az group create --name aquaguard --location eastus
   az iothubreact create --name aquaguard-hub --resource-group aquaguard
   az ml workspace create --name aquaguard-ml --resource-group aquaguard
   \`\`\`

2. **Deploy Models to Azure ML:**
   - Upload flood prediction model (pickle)
   - Create online endpoint for real-time scoring
   - Set up batch inference for daily flood forecasts

3. **Configure Azure IoT Hub:**
   - Create device identities for sensors/satellites
   - Set up message routing to Azure SQL
   - Enable message enrichment (add location metadata)

4. **Setup Power BI Service:**
   - Publish dashboard to Power BI Online
   - Configure automatic refresh (every 5 min)
   - Enable alerts (when flood_risk > 70%, send email/Teams notification)

5. **Add Mobile Interface:**
   - Power BI Mobile App (free tier)
   - Or: Build custom mobile app using Azure App Service

**Estimated cost:** $500–1000/month for 1M sensors, 100K+ dashboards

---

## Phase 4: First Responder Integration

### 4.1 Alert Routing

**Option A: Email/SMS (Simple)**
\`\`\`python
# In scripts/05_generate_alerts.py, add:
import smtplib

def send_alert(alert):
    email_body = f"""
    {alert['alert_type']} ALERT
    Location: {alert['location']}
    Severity: {alert['severity']}
    Message: {alert['message']}
    """
    # Send to dispatch@fire-dept.gov
    smtp.send_message(email_body)
\`\`\`

**Option B: Teams/Slack Integration (Recommended)**
\`\`\`python
import requests

def post_to_teams(alert):
    webhook_url = os.environ["TEAMS_WEBHOOK"]
    payload = {
        "text": f"🚨 {alert['alert_type']}: {alert['severity']}",
        "sections": [
            {
                "activityTitle": alert['location'],
                "text": alert['message'],
                "facts": [
                    {"name": "Severity", "value": alert['severity']},
                    {"name": "Confidence", "value": f"{alert['confidence']*100:.0f}%"}
                ]
            }
        ]
    }
    requests.post(webhook_url, json=payload)
\`\`\`

**Option C: Custom Dispatch System (Advanced)**
- REST API endpoint for alerts
- Integrate with CAD (Computer-Aided Dispatch) systems
- Two-way communication (acknowledge receipt, mark resolved)

### 4.2 Training First Responders

**Curriculum (1 day):**
- Hour 1: What is AquaGuard AI? Demo the system.
- Hour 2: How to read alerts; confidence scores; when to trust vs. verify
- Hour 3: Integration with dispatch; testing alerts
- Hour 4: Edge cases; false alarms; manual override procedures

**Certification:** Create a quiz ensuring responders understand:
- What each alert means
- How long to respond
- Which actions to take
- When to escalate

---

## Phase 5: Scaling Globally

### 5.1 Multi-Region Deployment

**Step 1: Regionalize Models**
- Train separate flood models per region (different rainfall patterns, geologies)
- Example: Bangladesh model ≠ USA model (monsoon vs. spring snowmelt)
- Update Azure ML to store region-specific endpoints

**Step 2: Localize Data**
- Partner with local weather agencies (WMO network)
- Use local satellite ground stations (ground-truth validation)
- Integrate regional AIS providers

**Step 3: Compliance & Localization**
- Deploy Azure regions closest to users (data residency)
- Support local languages (alert messages in Bengali, Swahili, etc.)
- Follow GDPR/local privacy laws

**Step 4: Cost Optimization**
- Use spot instances for batch inference (70% cheaper)
- Cache predictions (flood forecast doesn't change every 5 min)
- Compress data before transmission

### 5.2 Global Roadmap

| Year | Regions | Investment | Lives Impacted |
|---|---|---|---|
| **2025** | 3 (Bangladesh, Nigeria, Indonesia) | $2M setup + $500K/yr ops | 15M at-risk |
| **2026** | 10 (Asia, Africa, South America) | +$5M | 100M at-risk |
| **2027** | 30+ (global) | +$10M | 500M+ at-risk |
| **2028+** | Integrated into UN OCHA (UN Office for Humanitarian Affairs) | Ongoing | 4B at-risk |

---

## Monitoring & Maintenance

### Weekly Checks
- [ ] All data sources connected and updating
- [ ] Model predictions reasonable (spot-check against manual forecasts)
- [ ] Alert volume reasonable (no spikes indicating false positives)
- [ ] Dashboard loading <3 seconds

### Monthly Checks
- [ ] Retrain flood model with latest data
- [ ] Validate spill detections against news reports
- [ ] Check false alarm rate (target: <5%)
- [ ] Gather user feedback from first responders

### Quarterly Checks
- [ ] Update Azure ML models with latest Microsoft best practices
- [ ] Security audit (penetration testing)
- [ ] Cost analysis and optimization
- [ ] Feature roadmap based on user requests

---

## Troubleshooting

| Issue | Cause | Solution |
|---|---|---|
| Flood alerts too frequent | Threshold too low (model overfitting) | Retrain with more historical data; raise threshold from 70% to 75% |
| Ship emergencies not detected | AIS data gaps | Add redundant data source (satellite AIS, HF radio) |
| Satellite spill detections missing | Cloud cover obscuring image | Integrate Sentinel-1 SAR (works through clouds) |
| Power BI dashboard slow | Too many rows of data | Archive old alerts (>30 days) to historical table |
| First responders ignoring alerts | Crying wolf (false alarms) | Improve confidence scores; provide explanation per alert |

---

## Support & Contact

- **Technical Issues:** GitHub Issues or support@aquaguard-ai.com
- **Feature Requests:** Roadmap board on GitHub
- **Emergency Escalation:** 24/7 on-call engineer (TBD)
- **Business Development:** Partnerships with UN, NGOs, governments

---

**Last Updated:** 2025-01-15
**Next Review:** Q2 2025
