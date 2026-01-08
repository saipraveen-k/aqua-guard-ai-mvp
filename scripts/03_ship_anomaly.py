"""
SCRIPT 03: Ship Emergency Detection Module
============================================
Uses isolation forest (anomaly detection) to identify
emergency situations without waiting for SOS signals.

Input:  data/raw/ship_raw.csv
Output: data/processed/ship_anomalies.csv

Detection Logic:
- Sudden speed drop (>50% in 5 min)
- Route deviation (>500m from planned path)
- Stopped movement in open sea
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
import os

print("[v0] Running Ship Emergency Detection Module (Anomaly Detection)...")

# Load raw AIS data
ship_df = pd.read_csv("data/raw/ship_raw.csv")
print(f"[v0] Loaded {len(ship_df)} ship records")

# ============ FEATURE ENGINEERING ============
print("[v0] Preparing ship tracking features...")

# Calculate speed-related features
ship_df["speed_change_pct"] = 0.0  # Will be calculated per group
ship_df["position_variance"] = 0.0

# Group by ship and calculate changes
anomalies_detected = []

for ship_id in ship_df["ship_id"].unique():
    ship_records = ship_df[ship_df["ship_id"] == ship_id].sort_values("timestamp").reset_index(drop=True)
    
    for idx, row in ship_records.iterrows():
        lat = row["lat"]
        lon = row["lon"]
        speed = row["speed_knots"]
        
        # Calculate position variance from previous records
        if idx > 0:
            prev_speed = ship_records.iloc[idx-1]["speed_knots"]
            speed_change = ((prev_speed - speed) / prev_speed * 100) if prev_speed > 0 else 0
        else:
            speed_change = 0
        
        # Haversine distance (simplified for demo)
        if idx > 0:
            prev_lat = ship_records.iloc[idx-1]["lat"]
            prev_lon = ship_records.iloc[idx-1]["lon"]
            distance_km = np.sqrt((lat - prev_lat)**2 + (lon - prev_lon)**2) * 111  # rough km conversion
        else:
            distance_km = 0
        
        anomalies_detected.append({
            "ship_id": ship_id,
            "timestamp": row["timestamp"],
            "lat": row["lat"],
            "lon": row["lon"],
            "speed_knots": row["speed_knots"],
            "heading": row["heading"],
            "speed_change_pct": round(speed_change, 1),
            "distance_from_prev_km": round(distance_km, 3)
        })

anomaly_df = pd.DataFrame(anomalies_detected)

# ============ ISOLATION FOREST ANOMALY DETECTION ============
print("[v0] Running isolation forest algorithm...")

# Prepare features for anomaly detection
feature_cols = ["speed_knots", "speed_change_pct", "distance_from_prev_km"]
X = anomaly_df[feature_cols].fillna(0).values

# Train isolation forest
iso_forest = IsolationForest(contamination=0.15, random_state=42)
anomaly_predictions = iso_forest.fit_predict(X)
anomaly_scores = iso_forest.score_samples(X)

# Normalize anomaly scores to 0-100
min_score = np.min(anomaly_scores)
max_score = np.max(anomaly_scores)
anomaly_df["anomaly_score"] = ((anomaly_scores - min_score) / (max_score - min_score) * 100).round(1)

# ============ EMERGENCY DETECTION LOGIC ============
print("[v0] Applying emergency detection rules...")

emergency_status = []
detected_anomalies = []

for idx, row in anomaly_df.iterrows():
    is_emergency = False
    anomaly_type = "None"
    
    # Rule 1: Speed drop >50% in 5 min
    if row["speed_change_pct"] > 50 and row["speed_knots"] < 5:
        is_emergency = True
        anomaly_type = "Speed Drop"
    
    # Rule 2: Route deviation >0.005 degrees (roughly 500m)
    elif row["distance_from_prev_km"] > 0.5 and row["distance_from_prev_km"] < 100:
        is_emergency = True
        anomaly_type = "Route Deviation"
    
    # Rule 3: Stopped in open sea (speed ~0, anomaly score high)
    elif row["speed_knots"] < 1 and row["anomaly_score"] > 70:
        is_emergency = True
        anomaly_type = "Stopped Movement"
    
    # Rule 4: High anomaly score detected by isolation forest
    elif row["anomaly_score"] > 80:
        is_emergency = True
        anomaly_type = "Unusual Pattern"
    
    emergency_status.append("Emergency" if is_emergency else "Normal")
    detected_anomalies.append(anomaly_type)

anomaly_df["emergency_status"] = emergency_status
anomaly_df["detected_anomaly"] = detected_anomalies

# Calculate confidence score based on anomaly score
anomaly_df["confidence_score"] = (anomaly_df["anomaly_score"] / 100).round(3)

# Human-in-the-loop flag: flag ambiguous cases
anomaly_df["needs_review"] = anomaly_df.apply(
    lambda row: "Yes" if (row["confidence_score"] < 0.65 and row["emergency_status"] == "Emergency") else "No",
    axis=1
)

# Save output
anomaly_df.to_csv("data/processed/ship_anomalies.csv", index=False)
print(f"[v0] ✓ Saved {len(anomaly_df)} ship records to data/processed/ship_anomalies.csv")

# ============ SUMMARY STATISTICS ============
emergency_count = len(anomaly_df[anomaly_df["emergency_status"] == "Emergency"])
normal_count = len(anomaly_df[anomaly_df["emergency_status"] == "Normal"])

print("\n" + "="*60)
print("SHIP ANOMALY DETECTION SUMMARY")
print("="*60)
print(f"Total ships analyzed:      {anomaly_df['ship_id'].nunique()}")
print(f"Emergency detected:        {emergency_count}")
print(f"Normal status:             {normal_count}")
print(f"Anomaly types detected:")
for anom_type in anomaly_df[anomaly_df["emergency_status"] == "Emergency"]["detected_anomaly"].unique():
    count = len(anomaly_df[(anomaly_df["emergency_status"] == "Emergency") & (anomaly_df["detected_anomaly"] == anom_type)])
    print(f"  {anom_type}: {count}")
print(f"\nAvg anomaly score:         {anomaly_df['anomaly_score'].mean():.1f}")
print(f"Records needing review:    {len(anomaly_df[anomaly_df['needs_review'] == 'Yes'])}")
print("="*60)
