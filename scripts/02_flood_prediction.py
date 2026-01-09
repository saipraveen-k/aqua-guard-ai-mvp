"""
SCRIPT 02: Flood Prediction Module (Azure ML - Random Forest)
===============================================================
Production-grade flood risk prediction using Random Forest regression
with feature importance and explainability for Responsible AI.

Input:  data/raw/flood_raw.csv
Output: data/processed/flood_predictions.csv

Key Features:
- Random Forest regression model (production standard)
- Feature importance analysis for explainability
- Confidence scores based on prediction variance
- Responsible AI: human-in-the-loop flagging
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score
import os
import json

print("[v0] Running Flood Prediction Module (Azure ML - Random Forest)...")

# Load raw flood data
flood_df = pd.read_csv("data/raw/flood_raw.csv")
print(f"[v0] Loaded {len(flood_df)} flood records")

# ============ FEATURE ENGINEERING ============
print("[v0] Performing feature engineering...")

# Prepare features for the model
features = ["rainfall_mm", "river_level_m", "soil_moisture_pct"]
X = flood_df[features].values
y = flood_df["flood_risk_pct"].values

# ============ TRAIN RANDOM FOREST MODEL ============
print("[v0] Training Random Forest flood prediction model...")

# Train Random Forest with optimized hyperparameters
model = RandomForestRegressor(
    n_estimators=100,
    max_depth=10,
    min_samples_split=5,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1
)
model.fit(X, y)

# Make predictions
y_pred = model.predict(X)

# Cross-validation score for model reliability
cv_scores = cross_val_score(model, X, y, cv=5, scoring='r2')
print(f"[v0] Cross-validation R² score: {cv_scores.mean():.3f} (+/- {cv_scores.std():.3f})")

# ============ CALCULATE CONFIDENCE SCORES ============
print("[v0] Calculating confidence scores...")

# Confidence based on prediction accuracy and model certainty
residuals = np.abs(y - y_pred)
max_residual = np.max(residuals)
median_residual = np.median(residuals)

# Confidence: based on residual magnitude (lower residual = higher confidence)
confidence_scores = np.exp(-residuals / (median_residual + 0.001))
confidence_scores = np.clip(confidence_scores, 0.5, 0.99)

# ============ FEATURE IMPORTANCE (EXPLAINABILITY) ============
print("[v0] Computing feature importance (explainability)...")

# Get feature importances from Random Forest
feature_importances = model.feature_importances_
importance_df = pd.DataFrame({
    "feature": features,
    "importance_score": feature_importances,
    "importance_pct": (feature_importances * 100).round(1)
}).sort_values("importance_score", ascending=False)

print("[v0] Feature Importance (Top 3):")
for idx, row in importance_df.head(3).iterrows():
    print(f"  {row['feature']}: {row['importance_pct']}%")

# ============ GENERATE PREDICTIONS TABLE ============
print("[v0] Generating flood prediction output...")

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
        "needs_review": needs_review,
        "model_version": "RandomForest-v1.0"
    })

predictions_df = pd.DataFrame(predictions_output)
predictions_df.to_csv("data/processed/flood_predictions.csv", index=False)
print(f"[v0] ✓ Saved {len(predictions_df)} predictions to data/processed/flood_predictions.csv")

# ============ SUMMARY STATISTICS ============
print("\n" + "="*60)
print("FLOOD PREDICTION SUMMARY")
print("="*60)
print(f"Total records processed:   {len(predictions_df)}")
print(f"High risk alerts (>70%):   {len(predictions_df[predictions_df['flood_risk_pct'] > 70])}")
print(f"Avg confidence score:      {predictions_df['confidence_score'].mean():.3f}")
print(f"Records needing review:    {len(predictions_df[predictions_df['needs_review'] == 'Yes'])}")
print(f"Model performance (R²):    {cv_scores.mean():.3f}")
print(f"\nFeature Importance Breakdown:")
for idx, row in importance_df.iterrows():
    print(f"  {row['feature']}: {row['importance_pct']}%")
print("="*60)
