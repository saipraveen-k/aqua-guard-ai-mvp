"""
SCRIPT 02: Flood Prediction Module (Azure ML Simulation)
=========================================================
Uses Azure Machine Learning approach (regression + feature importance)
to predict flood risk based on rainfall, river level, and soil moisture.

Input:  data/raw/flood_raw.csv
Output: data/processed/flood_predictions.csv

Key Features:
- Regression model to predict flood_risk_pct
- Feature importance (top 3 factors affecting risk)
- Confidence scores for each prediction
- Explainability for Responsible AI
"""

import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.inspection import permutation_importance
import os

print("[v0] Running Flood Prediction Module (Azure ML Simulation)...")

# Load raw flood data
flood_df = pd.read_csv("data/raw/flood_raw.csv")
print(f"[v0] Loaded {len(flood_df)} flood records")

# ============ FEATURE ENGINEERING ============
print("[v0] Performing feature engineering...")

# Prepare features for the model
features = ["rainfall_mm", "river_level_m", "soil_moisture_pct"]
X = flood_df[features].values
y = flood_df["flood_risk_pct"].values

# Standardize features (best practice for regression)
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# ============ TRAIN REGRESSION MODEL ============
print("[v0] Training flood prediction model...")

# Train a linear regression model (simulating Azure ML)
model = LinearRegression()
model.fit(X_scaled, y)

# Make predictions
y_pred = model.predict(X_scaled)

# ============ CALCULATE CONFIDENCE SCORES ============
print("[v0] Calculating confidence scores...")

# Confidence based on prediction proximity to actual values
residuals = np.abs(y - y_pred)
max_residual = np.max(residuals)
confidence_scores = 1 - (residuals / max_residual) * 0.5  # Range: 0.5-1.0

# ============ FEATURE IMPORTANCE (EXPLAINABILITY) ============
print("[v0] Computing feature importance (explainability)...")

# Use permutation importance for interpretability
perm_importance = permutation_importance(model, X_scaled, y, n_repeats=10, random_state=42)
importance_df = pd.DataFrame({
    "feature": features,
    "importance_score": perm_importance.importances_mean
}).sort_values("importance_score", ascending=False)

print("[v0] Feature Importance (Top 3):")
for idx, row in importance_df.head(3).iterrows():
    print(f"  {row['feature']}: {row['importance_score']:.3f}")

# ============ GENERATE PREDICTIONS TABLE ============
print("[v0] Generating flood prediction output...")

# Assign top 3 features for each record
top_3_features = importance_df.head(3)["feature"].tolist()

predictions_output = []
for i, row in flood_df.iterrows():
    feature_values = {
        "rainfall_mm": row["rainfall_mm"],
        "river_level_m": row["river_level_m"],
        "soil_moisture_pct": row["soil_moisture_pct"]
    }
    
    # Sort features by their global importance
    contributing_factors = sorted(
        [(f, feature_values[f]) for f in top_3_features],
        key=lambda x: importance_df[importance_df["feature"]==x[0]]["importance_score"].values[0],
        reverse=True
    )
    
    # Human-readable feature explanation
    feature_explanation = " + ".join([f"{f[0]}={f[1]:.1f}" for f in contributing_factors])
    
    # Human-in-the-loop flag: if confidence is low or risk is borderline, flag for review
    needs_review = "Yes" if confidence_scores[i] < 0.65 or (65 <= y_pred[i] <= 75) else "No"
    
    predictions_output.append({
        "timestamp": row["timestamp"],
        "location_id": row["location_id"],
        "rainfall_mm": row["rainfall_mm"],
        "river_level_m": row["river_level_m"],
        "soil_moisture_pct": row["soil_moisture_pct"],
        "flood_risk_pct": round(y_pred[i], 1),
        "expected_time_to_flood_hr": row["time_to_flood_hr"],
        "risk_level": row["risk_level"],
        "confidence_score": round(confidence_scores[i], 3),
        "top_3_contributing_factors": feature_explanation,
        "needs_review": needs_review
    })

predictions_df = pd.DataFrame(predictions_output)
predictions_df.to_csv("data/processed/flood_predictions.csv", index=False)
print(f"[v0] ✓ Saved {len(predictions_df)} predictions to data/processed/flood_predictions.csv")

# ============ SUMMARY STATISTICS ============
print("\n" + "="*60)
print("FLOOD PREDICTION SUMMARY")
print("="*60)
print(f"Total records processed:  {len(predictions_df)}")
print(f"High risk alerts (>70%):  {len(predictions_df[predictions_df['flood_risk_pct'] > 70])}")
print(f"Avg confidence score:     {predictions_df['confidence_score'].mean():.3f}")
print(f"Records needing review:   {len(predictions_df[predictions_df['needs_review'] == 'Yes'])}")
print(f"\nModel coefficients (weighted feature impact):")
for i, feature in enumerate(features):
    print(f"  {feature}: {model.coef_[i]:.4f}")
print("="*60)
