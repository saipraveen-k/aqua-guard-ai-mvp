"""
SCRIPT 01: Simulate Real-Time Sensor Data
==========================================
Generates realistic flood, ship, and spill data for demo purposes.
This script creates fresh CSV files in data/raw/ to simulate
real-world sensor streams and AIS transponders.

Output:
- data/raw/flood_raw.csv (100 rows, 7 columns)
- data/raw/ship_raw.csv (50 rows, 8 columns)
- data/raw/spill_images/ (manifest of sample images)
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import os
import json

# Create data directories if they don't exist
os.makedirs("data/raw/spill_images", exist_ok=True)
os.makedirs("data/processed", exist_ok=True)
os.makedirs("data/geo", exist_ok=True)

print("[v0] Generating AquaGuard AI simulation data...")

# ============ FLOOD DATA GENERATION ============
print("[v0] Creating flood sensor data...")

# Simulate 48 hours of data from 5 river sensor locations
locations = ["RIVER_001", "RIVER_002", "RIVER_003", "RIVER_004", "RIVER_005"]
start_time = datetime.now() - timedelta(hours=48)
timestamps = [start_time + timedelta(hours=i) for i in range(48)]

flood_data = []
for loc in locations:
    for ts in timestamps:
        # Simulate increasing rainfall → rising river level → flood risk
        hour_of_day = ts.hour
        base_rainfall = 20 + 10 * np.sin(hour_of_day / 12)  # Rainfall pattern
        rainfall = max(0, base_rainfall + np.random.normal(0, 5))
        
        river_level = 2.5 + rainfall * 0.08 + np.random.normal(0, 0.1)
        soil_moisture = 65 + rainfall * 0.5 + np.random.normal(0, 3)
        
        # Flood risk increases with rainfall and river level
        flood_risk = min(100, (rainfall / 50) * 40 + (river_level / 5) * 40 + (soil_moisture / 100) * 20)
        
        # Time to flood: high risk = imminent (1-6 hours), low risk = none or far away
        if flood_risk > 70:
            time_to_flood = np.random.uniform(1, 6)
        else:
            time_to_flood = np.random.uniform(12, 48)
        
        # Risk level categorization
        if flood_risk < 40:
            risk_level = "Low"
        elif flood_risk < 70:
            risk_level = "Medium"
        else:
            risk_level = "High"
        
        flood_data.append({
            "timestamp": ts.strftime("%Y-%m-%d %H:%M:%S"),
            "location_id": loc,
            "rainfall_mm": round(rainfall, 2),
            "river_level_m": round(river_level, 2),
            "soil_moisture_pct": round(soil_moisture, 1),
            "flood_risk_pct": round(flood_risk, 1),
            "time_to_flood_hr": round(time_to_flood, 1),
            "risk_level": risk_level
        })

flood_df = pd.DataFrame(flood_data)
flood_df.to_csv("data/raw/flood_raw.csv", index=False)
print(f"[v0] ✓ Created {len(flood_df)} flood records in data/raw/flood_raw.csv")

# ============ SHIP AIS DATA GENERATION ============
print("[v0] Creating ship AIS data...")

# Simulate 50 ships with various emergency scenarios
ship_ids = [f"SHIP_{chr(65+i//2)}{i%100:03d}" for i in range(50)]
start_time = datetime.now() - timedelta(hours=24)
timestamps = [start_time + timedelta(minutes=i*30) for i in range(50)]

ship_data = []
for i, ship_id in enumerate(ship_ids):
    ts = timestamps[i % len(timestamps)]
    
    # Normal ship parameters
    base_speed = np.random.uniform(8, 20)  # knots
    heading = np.random.uniform(0, 360)  # degrees
    lat = np.random.uniform(30, 40)  # Simulated maritime zone
    lon = np.random.uniform(-125, -110)
    
    # Scenario 1: 10% of ships show emergency signs (speed drop or route deviation)
    if np.random.random() < 0.1:
        if np.random.random() < 0.5:
            # Speed drop scenario
            speed = base_speed * np.random.uniform(0.3, 0.5)  # >50% drop
            emergency = "Emergency"
            anomaly_score = np.random.uniform(75, 98)
            detected_anomaly = "Speed Drop"
        else:
            # Route deviation scenario
            lat += np.random.uniform(-0.8, 0.8)  # >500m deviation
            lon += np.random.uniform(-0.8, 0.8)
            speed = base_speed
            emergency = "Emergency"
            anomaly_score = np.random.uniform(70, 95)
            detected_anomaly = "Route Deviation"
    else:
        speed = base_speed
        emergency = "Normal"
        anomaly_score = np.random.uniform(5, 25)
        detected_anomaly = "None"
    
    ship_data.append({
        "ship_id": ship_id,
        "timestamp": ts.strftime("%Y-%m-%d %H:%M:%S"),
        "lat": round(lat, 4),
        "lon": round(lon, 4),
        "speed_knots": round(speed, 2),
        "heading": round(heading, 1),
        "emergency_status": emergency,
        "anomaly_score": round(anomaly_score, 1),
        "detected_anomaly": detected_anomaly
    })

ship_df = pd.DataFrame(ship_data)
ship_df.to_csv("data/raw/ship_raw.csv", index=False)
print(f"[v0] ✓ Created {len(ship_df)} ship records in data/raw/ship_raw.csv")

# ============ OIL SPILL IMAGE MANIFEST ============
print("[v0] Creating oil spill image manifest...")

# Simulate satellite image detections
# In real scenarios, these would be actual satellite images
spill_images = []
for i in range(20):
    image_id = f"spill_{i+1:03d}.jpg"
    
    # 30% of images show spills
    if np.random.random() < 0.30:
        spill_detected = "Yes"
        severity = np.random.choice(["Low", "Medium", "High"], p=[0.2, 0.5, 0.3])
        area_km2 = {"Low": np.random.uniform(0.5, 5), 
                    "Medium": np.random.uniform(5, 20),
                    "High": np.random.uniform(20, 100)}[severity]
        confidence = np.random.uniform(0.85, 0.99)
    else:
        spill_detected = "No"
        severity = "None"
        area_km2 = 0
        confidence = np.random.uniform(0.90, 0.99)
    
    spill_images.append({
        "image_id": image_id,
        "timestamp": (datetime.now() - timedelta(hours=np.random.randint(0, 48))).strftime("%Y-%m-%d %H:%M:%S"),
        "lat": round(np.random.uniform(30, 40), 4),
        "lon": round(np.random.uniform(-125, -110), 4),
        "spill_detected": spill_detected,
        "severity": severity,
        "area_km2": round(area_km2, 2) if spill_detected == "Yes" else 0,
        "confidence": round(confidence, 3)
    })

spill_df = pd.DataFrame(spill_images)
# Save manifest (in production, this would track actual satellite imagery)
spill_df.to_csv("data/raw/spill_images/manifest.csv", index=False)
print(f"[v0] ✓ Created {len(spill_df)} image records in data/raw/spill_images/manifest.csv")

# ============ SUMMARY ============
print("\n" + "="*60)
print("✓ DATA GENERATION COMPLETE")
print("="*60)
print(f"Flood data:        {len(flood_df)} records")
print(f"Ship data:         {len(ship_df)} records")
print(f"Spill images:      {len(spill_df)} samples")
print("\nNext steps:")
print("1. Run: python scripts/02_flood_prediction.py")
print("2. Run: python scripts/03_ship_anomaly.py")
print("3. Run: python scripts/04_spill_detection.py")
print("4. Run: python scripts/05_generate_alerts.py")
print("="*60)
