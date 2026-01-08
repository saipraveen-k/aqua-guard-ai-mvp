"""
SCRIPT 04: Oil Spill Detection Module (Azure AI Vision Simulation)
===================================================================
Simulates Azure AI Vision API for detecting oil spills from
satellite or drone imagery.

Input:  data/raw/spill_images/manifest.csv
Output: data/processed/spill_detections.csv

In production:
- Replace this with actual Azure AI Vision API calls
- Process real satellite imagery from Copernicus/Sentinel
- Use custom vision models trained on spill data
"""

import pandas as pd
import numpy as np
from datetime import datetime
import os

print("[v0] Running Oil Spill Detection Module (Azure AI Vision Simulation)...")

# Load spill image manifest
spill_manifest = pd.read_csv("data/raw/spill_images/manifest.csv")
print(f"[v0] Loaded {len(spill_manifest)} satellite images")

# ============ SIMULATE AZURE AI VISION DETECTION ============
print("[v0] Simulating Azure AI Vision API calls...")

detections = []

for idx, row in spill_manifest.iterrows():
    image_id = row["image_id"]
    
    # Simulated API response includes:
    # 1. Whether spill was detected
    # 2. Severity classification
    # 3. Estimated spill area
    # 4. Confidence score
    
    spill_detected = row["spill_detected"]
    severity = row["severity"]
    area_km2 = row["area_km2"]
    confidence = row["confidence"]
    
    # Add slight variance to simulate model uncertainty
    if spill_detected == "Yes":
        # Add noise to severity and area estimation
        area_km2_with_noise = area_km2 * np.random.uniform(0.9, 1.1)
        confidence_with_noise = min(1.0, confidence * np.random.uniform(0.95, 1.0))
    else:
        area_km2_with_noise = 0
        confidence_with_noise = confidence
    
    # Human-in-the-loop: flag low-confidence detections
    needs_review = "Yes" if confidence_with_noise < 0.75 else "No"
    
    # Environmental impact estimate (for storytelling)
    if severity == "High":
        impact = "Critical - Marine wildlife threatened"
    elif severity == "Medium":
        impact = "Moderate - Ecosystem damage possible"
    elif severity == "Low":
        impact = "Minor - Localized contamination"
    else:
        impact = "None detected"
    
    detections.append({
        "image_id": image_id,
        "timestamp": row["timestamp"],
        "lat": row["lat"],
        "lon": row["lon"],
        "spill_detected": spill_detected,
        "severity": severity,
        "area_km2": round(area_km2_with_noise, 2),
        "confidence": round(confidence_with_noise, 3),
        "environmental_impact": impact,
        "needs_review": needs_review,
        "api_model": "AzureVisionCustom-Spill-v2.0"  # Simulated model name
    })

detections_df = pd.DataFrame(detections)
detections_df.to_csv("data/processed/spill_detections.csv", index=False)
print(f"[v0] ✓ Saved {len(detections_df)} detections to data/processed/spill_detections.csv")

# ============ SUMMARY STATISTICS ============
spills_detected = len(detections_df[detections_df["spill_detected"] == "Yes"])
no_spill = len(detections_df[detections_df["spill_detected"] == "No"])

print("\n" + "="*60)
print("OIL SPILL DETECTION SUMMARY")
print("="*60)
print(f"Images processed:          {len(detections_df)}")
print(f"Spills detected:           {spills_detected}")
print(f"Clean (no spill):          {no_spill}")
print(f"Detection confidence:      {detections_df['confidence'].mean():.3f} avg")

# Severity breakdown
if spills_detected > 0:
    print(f"\nSeverity Distribution (detected spills):")
    severity_counts = detections_df[detections_df["spill_detected"] == "Yes"]["severity"].value_counts()
    for severity, count in severity_counts.items():
        total_area = detections_df[(detections_df["spill_detected"] == "Yes") & (detections_df["severity"] == severity)]["area_km2"].sum()
        print(f"  {severity}: {count} detections, {total_area:.1f} km² total")

print(f"\nRecords needing review:    {len(detections_df[detections_df['needs_review'] == 'Yes'])}")
print("="*60)
