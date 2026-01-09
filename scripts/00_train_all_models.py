"""
SCRIPT 00: Master Training Orchestrator (Azure ML Pipeline)
===========================================================
Runs all AquaGuard AI ML models in sequence:
1. Flood Risk Prediction (Random Forest)
2. Ship Emergency Detection (Isolation Forest + SMOTE)
3. Oil/Chemical Spill Detection (Azure AI Vision)
4. Generate Alerts and update dashboards

Usage: python scripts/00_train_all_models.py
"""

import subprocess
import sys
import os
from datetime import datetime

print("\n" + "="*70)
print("AQUAGUARD AI - MASTER ML TRAINING ORCHESTRATOR")
print("="*70)
print(f"Start time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
print("="*70 + "\n")

scripts_to_run = [
    ("01_simulate_data.py", "Data Simulation"),
    ("02_flood_prediction.py", "Flood Prediction (Random Forest)"),
    ("03_ship_anomaly.py", "Ship Anomaly Detection (Isolation Forest)"),
    ("04_spill_detection.py", "Spill Detection (Azure AI Vision)"),
    ("05_generate_alerts.py", "Alert Generation & Logging"),
    ("06_update_dashboard.py", "Dashboard Data Pipeline")
]

failed_scripts = []
successful_scripts = []

for script_name, description in scripts_to_run:
    script_path = f"scripts/{script_name}"
    
    print(f"\n[STEP] Running: {description}")
    print(f"       Script: {script_name}")
    print("-" * 70)
    
    try:
        result = subprocess.run(
            [sys.executable, script_path],
            check=True,
            capture_output=True,
            text=True,
            timeout=60
        )
        
        print(result.stdout)
        successful_scripts.append(description)
        
    except subprocess.TimeoutExpired:
        print(f"ERROR: {script_name} timed out after 60 seconds")
        failed_scripts.append((description, "Timeout"))
    except subprocess.CalledProcessError as e:
        print(f"ERROR in {script_name}:")
        print(e.stdout)
        print(e.stderr)
        failed_scripts.append((description, str(e)))
    except Exception as e:
        print(f"ERROR: {str(e)}")
        failed_scripts.append((description, str(e)))

# ============ FINAL SUMMARY ============
print("\n" + "="*70)
print("TRAINING PIPELINE SUMMARY")
print("="*70)
print(f"End time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
print(f"\nSuccessfully trained: {len(successful_scripts)}/{len(scripts_to_run)}")
for script in successful_scripts:
    print(f"  ✓ {script}")

if failed_scripts:
    print(f"\nFailed: {len(failed_scripts)}")
    for script, error in failed_scripts:
        print(f"  ✗ {script}: {error}")
else:
    print("\n✓ ALL MODELS TRAINED SUCCESSFULLY!")
    print("Ready for deployment to Power BI and dashboard visualization.")

print("="*70 + "\n")
