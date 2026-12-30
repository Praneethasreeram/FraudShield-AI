
from pathlib import Path

import joblib
import pandas as pd

from app.ml.features import build_features


# Locate and load the saved ML model
MODEL_PATH = Path(__file__).resolve().parents[1] / "ml" / "model.joblib"

bundle = joblib.load(MODEL_PATH)

model = bundle["model"]
threshold = bundle["threshold"]


def predict_transaction(transaction):

    # Convert transaction details into a DataFrame
    df = pd.DataFrame([transaction.model_dump()])

    # Convert raw data into the 9 model features
    features = build_features(df)

    # Predict probability of fraud
    probability = float(model.predict_proba(features)[0][1])

    # Compare probability with the decision threshold
    is_fraud = probability >= threshold

    return {
        "fraud_probability": round(probability, 4),
        "is_fraud": is_fraud,
        "decision": "FRAUD" if is_fraud else "NORMAL"
    }
