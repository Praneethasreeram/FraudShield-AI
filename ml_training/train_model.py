"""Clean, split, train a calibrated Random Forest, pick a threshold, save."""
import sys
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import precision_recall_curve
from sklearn.model_selection import cross_val_predict, train_test_split

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from app.ml.features import TXN_TYPES, build_features

data = Path(__file__).parent / "dataset"
df = pd.read_csv(data / "transactions.csv").dropna()
# No de-duplication: identical rows can be separate, valid payments.
df = df[(df.amount > 0) & df.txn_type.isin(TXN_TYPES)]

train, test = train_test_split(df, test_size=.2, stratify=df.is_fraud, random_state=42)
test.to_csv(data / "test.csv", index=False)
X, y = build_features(train), train.is_fraud

forest = RandomForestClassifier(n_estimators=150, min_samples_leaf=20, random_state=42, n_jobs=-1)
model = CalibratedClassifierCV(forest, method="sigmoid", cv=3)

# Threshold comes from training data only (best F1), never from the test set.
p = cross_val_predict(model, X, y, cv=3, method="predict_proba")[:, 1]
prec, rec, thr = precision_recall_curve(y, p)
f1 = 2 * prec[:-1] * rec[:-1] / np.maximum(prec[:-1] + rec[:-1], 1e-9)
threshold = float(thr[f1.argmax()])

model.fit(X, y)
joblib.dump({"model": model, "threshold": threshold, "version": "rf-synthetic-1"},
            ROOT / "backend" / "app" / "ml" / "model.joblib", compress=3)
print(f"Model saved. Decision threshold: {threshold:.3f}")
