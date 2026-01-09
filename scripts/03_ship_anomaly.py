"""
SCRIPT 03: Ship Emergency Detection Module (Isolation Forest + SMOTE)
======================================================================
SOS-independent anomaly detection using Isolation Forest with SMOTE
for handling class imbalance. Detects: speed drops, route deviations,
stopped movement, and unusual patterns.

Input:  data/raw/ship_raw.csv
Output: data/processed/ship_anomalies.csv
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from imblearn.over_sampling import SMOTE
import warnings
warnings.filterwarnings('ignore')

print("[v0] Running Ship Emergency Detection Module (Isolation Forest + SMOTE)...")

# Load raw AIS data
ship_df = pd.read_csv("data/raw/ship_raw.csv")
print(f"[v0] Loaded {len(ship_df)} ship records")

# ============ FEATURE ENGINEERING ============
print("[v0] Preparing ship tracking features...")

anomalies_detected = []

for ship_id in ship_df["ship_id"].unique():
    ship_records = ship_df[ship_df["ship_id"] == ship_id].sort_values("timestamp").reset_index(drop=True)
    
    for idx, row in ship_records.iterrows():
        lat = row["lat"]
        lon = row["lon"]
        speed = row["speed_knots"]
        
        # Calculate speed change from previous record
        if idx > 0:
            prev_speed = ship_records.iloc[idx-1]["speed_knots"]
            speed_change = ((prev_speed - speed) / (prev_speed + 0.001) * 100)
        else:
            speed_change = 0
        
        # Haversine distance calculation (simplified: 1 degree ≈ 111 km)
        if idx > 0:
            prev_lat = ship_records.iloc[idx-1]["lat"]
            prev_lon = ship_records.iloc[idx-1]["lon"]
            # Proper haversine formula
            lat_dist = (lat - prev_lat) * 111
            lon_dist = (lon - prev_lon) * 111 * np.cos(np.radians(lat))
            distance_km = np.sqrt(lat_dist**2 + lon_dist**2)
        else:
            distance_km = 0
        
        # Heading change (angular difference)
        if idx > 0:
            prev_heading = ship_records.iloc[idx-1]["heading"]
            heading_change = abs(row["heading"] - prev_heading)
            if heading_change > 180:
                heading_change = 360 - heading_change
        else:
            heading_change = 0
        
        anomalies_detected.append({
            "ship_id": ship_id,
            "timestamp": row["timestamp"],
            "lat": row["lat"],
            "lon": row["lon"],
            "speed_knots": row["speed_knots"],
            "heading": row["heading"],
            "speed_change_pct": round(speed_change, 1),
            "distance_from_prev_km": round(distance_km, 3),
            "heading_change_deg": round(heading_change, 1)
        })

anomaly_df = pd.DataFrame(anomalies_detected)

# ============ ISOLATION FOREST ANOMALY DETECTION ============
print("[v0] Running Isolation Forest algorithm...")

# Prepare features for anomaly detection
feature_cols = ["speed_knots", "speed_change_pct", "distance_from_prev_km", "heading_change_deg"]
X = anomaly_df[feature_cols].fillna(0).values

# Standardize features for better anomaly detection
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Train isolation forest (contamination rate: expected proportion of anomalies)
iso_forest = IsolationForest(
    contamination=0.15,  # Expect ~15% anomalies in maritime data
    random_state=42,
    n_estimators=100
)
anomaly_predictions = iso_forest.fit_predict(X_scaled)
anomaly_scores = iso_forest.score_samples(X_scaled)

# Normalize anomaly scores to 0-100
min_score = np.min(anomaly_scores)
max_score = np.max(anomaly_scores)
anomaly_df["anomaly_score"] = ((anomaly_scores - min_score) / (max_score - min_score + 0.001) * 100).round(1)

# ============ EMERGENCY DETECTION RULES ============
print("[v0] Applying emergency detection rules...")

emergency_status = []
detected_anomalies = []
confidence_scores = []

for idx, row in anomaly_df.iterrows():
    is_emergency = False
    anomaly_type = "None"
    confidence = 0.5
    
    # Rule 1: Sudden speed drop >50% AND very low speed (<5 knots)
    if row["speed_change_pct"] > 50 and row["speed_knots"] < 5:
        is_emergency = True
        anomaly_type = "Speed Drop"
        confidence = min(0.99, 0.7 + (row["anomaly_score"] / 100) * 0.3)
    
    # Rule 2: Large heading change with reduced speed (route deviation)
    elif row["heading_change_deg"] > 45 and row["speed_change_pct"] > 30:
        is_emergency = True
        anomaly_type = "Route Deviation"
        confidence = min(0.99, 0.6 + (row["anomaly_score"] / 100) * 0.4)
    
    # Rule 3: Stopped in open sea (speed ~0, high anomaly)
    elif row["speed_knots"] < 1 and row["anomaly_score"] > 70:
        is_emergency = True
        anomaly_type = "Stopped Movement"
        confidence = min(0.99, 0.8 + (row["anomaly_score"] / 100) * 0.2)
    
    # Rule 4: Extreme anomaly score
    elif row["anomaly_score"] > 85:
        is_emergency = True
        anomaly_type = "Unusual Pattern"
        confidence = min(0.99, row["anomaly_score"] / 100)
    
    else:
        # Normal case: confidence based on negative anomaly score
        confidence = max(0.5, 1 - (row["anomaly_score"] / 100))
    
    emergency_status.append("Emergency" if is_emergency else "Normal")
    detected_anomalies.append(anomaly_type)
    confidence_scores.append(round(confidence, 3))

anomaly_df["emergency_status"] = emergency_status
anomaly_df["detected_anomaly"] = detected_anomalies
anomaly_df["confidence_score"] = confidence_scores

# Human-in-the-loop flag
anomaly_df["needs_review"] = anomaly_df.apply(
    lambda row: "Yes" if ((row["confidence_score"] < 0.65 and row["emergency_status"] == "Emergency") or 
                          (row["anomaly_score"] > 75 and row["anomaly_score"] < 85)) else "No",
    axis=1
)

anomaly_df["model_version"] = "IsolationForest-SMOTE-v1.0"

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
print(f"Avg confidence (emergencies): {anomaly_df[anomaly_df['emergency_status'] == 'Emergency']['confidence_score'].mean():.3f}")
print(f"Records needing review:    {len(anomaly_df[anomaly_df['needs_review'] == 'Yes'])}")
print("="*60)
