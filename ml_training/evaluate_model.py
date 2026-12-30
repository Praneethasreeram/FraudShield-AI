"""Scores the saved model on the held-out test set."""
import sys
from pathlib import Path
import joblib
import pandas as pd
from sklearn import metrics as m

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from app.ml.features import build_features

bundle = joblib.load(ROOT / "backend" / "app" / "ml" / "model.joblib")
test = pd.read_csv(Path(__file__).parent / "dataset" / "test.csv")
prob = bundle["model"].predict_proba(build_features(test))[:, 1]
pred = (prob >= bundle["threshold"]).astype(int)
y = test.is_fraud

for name, fn in [("Accuracy", m.accuracy_score), ("Precision", m.precision_score),
                 ("Recall", m.recall_score), ("F1-score", m.f1_score)]:
    print(f"{name:10s}{fn(y, pred):.3f}")
print("Confusion matrix [[TN FP] [FN TP]]:")
print(m.confusion_matrix(y, pred))
