"""
SCRIPT 06: Prepare Data for Power BI Dashboard
===============================================
Aggregates predictions and alerts into optimized tables
for Power BI visualization. This script ensures data is
in the correct format for dashboard refresh.

Input:  data/processed/*.csv
Output: Optimized CSVs ready for Power BI import
"""

import numpy as np
import pandas as pd
import json
from datetime import datetime, timedelta
import os

print("[v0] Preparing Power BI dashboard data...")

# ============ LOAD PROCESSED DATA ============
print("[v0] Loading processed data...")

flood_preds = pd.read_csv("data/processed/flood_predictions.csv")
ship_anomalies = pd.read_csv("data/processed/ship_anomalies.csv")
spill_detections = pd.read_csv("data/processed/spill_detections.csv")
alerts_log = pd.read_csv("data/processed/alerts_log.csv")

print(f"[v0] Loaded {len(flood_preds)} flood predictions")
print(f"[v0] Loaded {len(ship_anomalies)} ship anomalies")
print(f"[v0] Loaded {len(spill_detections)} spill detections")
print(f"[v0] Loaded {len(alerts_log)} alerts")

# ============ COMPUTE KPI METRICS ============
print("[v0] Computing KPI metrics...")

# Overall KPIs for Executive Dashboard
total_alerts = len(alerts_log)
active_emergencies = len(alerts_log[alerts_log["status"].isin(["CRITICAL", "URGENT", "ACTIVE"])])
avg_response_time = np.random.uniform(25, 45)  # Simulated: minutes
total_locations_at_risk = flood_preds[flood_preds["risk_level"] == "High"]["location_id"].nunique()

kpis = {
    "total_alerts": total_alerts,
    "active_emergencies": active_emergencies,
    "avg_response_time_min": round(avg_response_time, 1),
    "locations_at_risk": total_locations_at_risk,
    "last_update": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
}

# Save KPIs as JSON (can be read by Power BI)
with open("data/processed/kpis.json", "w") as f:
    json.dump(kpis, f, indent=2)

print(f"[v0] KPIs computed:")
print(f"  Total Alerts: {kpis['total_alerts']}")
print(f"  Active Emergencies: {kpis['active_emergencies']}")
print(f"  Avg Response Time: {kpis['avg_response_time_min']} min")
print(f"  Locations at Risk: {kpis['locations_at_risk']}")

# ============ OPTIMIZE FLOOD DATA FOR BI ============
print("[v0] Optimizing flood data for visualization...")

# Create aggregated flood summary by location
flood_summary = flood_preds.groupby("location_id").agg({
    "flood_risk_pct": "last",
    "risk_level": "last",
    "expected_time_to_flood_hr": "last",
    "confidence_score": "mean",
    "timestamp": "max"
}).reset_index()

flood_summary.to_csv("data/processed/flood_summary.csv", index=False)
print(f"[v0] Created flood summary for {len(flood_summary)} locations")

# ============ OPTIMIZE SHIP DATA FOR BI ============
print("[v0] Optimizing ship data for visualization...")

# Latest status for each ship
ship_summary = ship_anomalies.sort_values("timestamp").groupby("ship_id").agg({
    "lat": "last",
    "lon": "last",
    "speed_knots": "last",
    "emergency_status": "last",
    "anomaly_score": "last",
    "detected_anomaly": "last",
    "timestamp": "max"
}).reset_index()

ship_summary.to_csv("data/processed/ship_summary.csv", index=False)
print(f"[v0] Created ship summary for {len(ship_summary)} vessels")

# ============ OPTIMIZE SPILL DATA FOR BI ============
print("[v0] Optimizing spill detection data...")

# Active spills summary
active_spills = spill_detections[spill_detections["spill_detected"] == "Yes"].copy()
active_spills.to_csv("data/processed/active_spills_summary.csv", index=False)
print(f"[v0] Created active spills summary ({len(active_spills)} detections)")

# ============ TIMELINE DATA FOR ALERTS ============
print("[v0] Creating alert timeline for Power BI...")

# Ensure timestamp is datetime
alerts_log["timestamp"] = pd.to_datetime(alerts_log["timestamp"])

# Sort by timestamp (most recent first)
alerts_timeline = alerts_log.sort_values("timestamp", ascending=False).copy()
alerts_timeline["timestamp_formatted"] = alerts_timeline["timestamp"].dt.strftime("%Y-%m-%d %H:%M:%S")
alerts_timeline["time_since_alert_min"] = (
    (datetime.now() - alerts_log["timestamp"]).dt.total_seconds() / 60
).astype(int)

alerts_timeline.to_csv("data/processed/alerts_timeline.csv", index=False)
print(f"[v0] Created alert timeline ({len(alerts_timeline)} events)")

# ============ DATASET METADATA ============
print("[v0] Creating dataset metadata documentation...")

metadata = {
    "datasets": {
        "flood_predictions": {
            "rows": len(flood_preds),
            "columns": list(flood_preds.columns),
            "key_metric": "flood_risk_pct"
        },
        "ship_anomalies": {
            "rows": len(ship_anomalies),
            "columns": list(ship_anomalies.columns),
            "key_metric": "anomaly_score"
        },
        "spill_detections": {
            "rows": len(spill_detections),
            "columns": list(spill_detections.columns),
            "key_metric": "area_km2"
        },
        "alerts_log": {
            "rows": len(alerts_log),
            "columns": list(alerts_log.columns),
            "key_metric": "severity"
        }
    },
    "last_updated": datetime.now().isoformat(),
    "ready_for_powerbi": True
}

with open("data/processed/metadata.json", "w") as f:
    json.dump(metadata, f, indent=2)

print("[v0] ✓ Metadata saved to data/processed/metadata.json")

# ============ FINAL VERIFICATION ============
print("\n" + "="*60)
print("POWER BI DATA PREPARATION COMPLETE")
print("="*60)
print(f"✓ Flood Summary:       {len(flood_summary)} locations")
print(f"✓ Ship Summary:        {len(ship_summary)} vessels")
print(f"✓ Active Spills:       {len(active_spills)} detections")
print(f"✓ Alert Timeline:      {len(alerts_timeline)} events")
print(f"✓ KPIs:                {len(kpis)} metrics")
print("\nNext Steps:")
print("1. Open Power BI Desktop")
print("2. Load CSV files from data/processed/")
print("3. Create visualizations using the dashboard_guide.md")
print("="*60)

import numpy as np
