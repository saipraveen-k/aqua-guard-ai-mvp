"""
SCRIPT 05: Alert Generation & Escalation Logic
================================================
Triggers alerts based on predictions from flood, ship, and spill modules.
Generates alerts_log.csv for Power BI visualization and external systems.

Alert Thresholds:
- Flood risk ≥ 70% → FLOOD ALERT
- Emergency status = Emergency → SHIP EMERGENCY
- Spill detected = Yes → OIL SPILL ALERT

Output:
- data/processed/alerts_log.csv (timestamp, type, location, status, message)
"""

import pandas as pd
import numpy as np
from datetime import datetime
import os

print("[v0] Generating alerts from all modules...")

alerts = []
alert_id_counter = 1000

# ============ FLOOD ALERTS ============
print("[v0] Processing flood risk alerts...")

flood_preds = pd.read_csv("data/processed/flood_predictions.csv")
flood_threshold = 70  # Alert if risk > 70%
confidence_threshold = 0.60  # Include if confidence > 60%

for idx, row in flood_preds.iterrows():
    if row["flood_risk_pct"] >= flood_threshold and row["confidence_score"] >= confidence_threshold:
        alert_id_counter += 1
        status = "URGENT" if row["flood_risk_pct"] > 85 else "ACTIVE"
        
        message = f"FLOOD ALERT: Risk {row['flood_risk_pct']:.0f}% at {row['location_id']}. "
        message += f"Time to flood: {row['expected_time_to_flood_hr']:.1f} hours. "
        message += f"Top factors: {row['top_3_contributing_factors']}"
        
        alerts.append({
            "alert_id": f"FLD_{alert_id_counter}",
            "timestamp": row["timestamp"],
            "alert_type": "Flood Risk",
            "severity": "High" if row["flood_risk_pct"] > 85 else "Medium",
            "location": row["location_id"],
            "status": status,
            "message": message,
            "confidence": row["confidence_score"],
            "needs_review": row["needs_review"]
        })

flood_alert_count = len([a for a in alerts if a["alert_type"] == "Flood Risk"])
print(f"[v0] Generated {flood_alert_count} flood alerts")

# ============ MARITIME EMERGENCY ALERTS ============
print("[v0] Processing maritime emergency alerts...")

ship_anomalies = pd.read_csv("data/processed/ship_anomalies.csv")
emergency_threshold = 70  # Anomaly score > 70 considered critical

for idx, row in ship_anomalies.iterrows():
    if row["emergency_status"] == "Emergency":
        alert_id_counter += 1
        status = "CRITICAL" if row["anomaly_score"] > 85 else "ACTIVE"
        
        message = f"SHIP EMERGENCY: {row['ship_id']} at ({row['lat']:.2f}, {row['lon']:.2f}). "
        message += f"Anomaly: {row['detected_anomaly']} (score: {row['anomaly_score']:.0f}/100). "
        message += f"Speed: {row['speed_knots']:.1f} knots."
        
        alerts.append({
            "alert_id": f"MAR_{alert_id_counter}",
            "timestamp": row["timestamp"],
            "alert_type": "Maritime Emergency",
            "severity": "Critical" if row["anomaly_score"] > 85 else "High",
            "location": f"{row['lat']:.2f},{row['lon']:.2f}",
            "status": status,
            "message": message,
            "confidence": row["confidence_score"],
            "needs_review": row["needs_review"]
        })

maritime_alert_count = len([a for a in alerts if a["alert_type"] == "Maritime Emergency"])
print(f"[v0] Generated {maritime_alert_count} maritime alerts")

# ============ OIL SPILL ALERTS ============
print("[v0] Processing oil spill detection alerts...")

spill_detections = pd.read_csv("data/processed/spill_detections.csv")

for idx, row in spill_detections.iterrows():
    if row["spill_detected"] == "Yes":
        alert_id_counter += 1
        status = "CRITICAL" if row["severity"] == "High" else ("ACTIVE" if row["severity"] == "Medium" else "MONITOR")
        
        message = f"OIL SPILL DETECTED: {row['severity']} severity at ({row['latitude']:.2f}, {row['longitude']:.2f}). "
        message += f"Est. area: {row['affected_area_km2']:.1f} km². "
        message += f"Impact: {row['environmental_impact']}"
        
        severity_map = {"High": "Critical", "Medium": "High", "Low": "Medium"}
        alerts.append({
            "alert_id": f"SPI_{alert_id_counter}",
            "timestamp": row["timestamp"],
            "alert_type": "Oil Spill",
            "severity": severity_map.get(row["severity"], "Low"),
            "location": f"{row['latitude']:.2f},{row['longitude']:.2f}",
            "status": status,
            "message": message,
            "confidence": row["confidence_score"],
            "needs_review": row["needs_review"]
        })

spill_alert_count = len([a for a in alerts if a["alert_type"] == "Oil Spill"])
print(f"[v0] Generated {spill_alert_count} oil spill alerts")

# ============ SAVE ALERTS LOG ============
print("[v0] Saving alerts log...")

alerts_df = pd.DataFrame(alerts)
alerts_df = alerts_df.sort_values("timestamp", ascending=False).reset_index(drop=True)
alerts_df.to_csv("data/processed/alerts_log.csv", index=False)

print(f"[v0] ✓ Saved {len(alerts_df)} total alerts to data/processed/alerts_log.csv")

# ============ SUMMARY & STATISTICS ============
print("\n" + "="*60)
print("ALERT GENERATION SUMMARY")
print("="*60)
print(f"Total alerts generated:    {len(alerts_df)}")
print(f"\nBy Type:")
for alert_type in alerts_df["alert_type"].unique():
    count = len(alerts_df[alerts_df["alert_type"] == alert_type])
    print(f"  {alert_type}: {count}")

print(f"\nBy Severity:")
for severity in ["Critical", "High", "Medium", "Low"]:
    count = len(alerts_df[alerts_df["severity"] == severity])
    if count > 0:
        print(f"  {severity}: {count}")

print(f"\nBy Status:")
for status in alerts_df["status"].unique():
    count = len(alerts_df[alerts_df["status"] == status])
    print(f"  {status}: {count}")

# Identify active emergencies
active_emergencies = len(alerts_df[alerts_df["status"].isin(["CRITICAL", "URGENT", "ACTIVE"])])
print(f"\nActive emergencies (CRITICAL/URGENT/ACTIVE): {active_emergencies}")
print(f"Requires human review:     {len(alerts_df[alerts_df['needs_review'] == 'Yes'])}")

print("\n" + "="*60)
print("SAMPLE ALERTS (Recent):")
print("="*60)
for idx, alert in alerts_df.head(3).iterrows():
    print(f"\n[{alert['alert_id']}] {alert['timestamp']}")
    print(f"Type: {alert['alert_type']} | Severity: {alert['severity']}")
    print(f"Status: {alert['status']}")
    print(f"Message: {alert['message'][:100]}...")

print("\n" + "="*60)
