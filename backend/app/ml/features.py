"""Feature order shared by training and prediction."""
import pandas as pd

TXN_TYPES = ["UPI", "BANK_TRANSFER", "WALLET"]
BASE = ["amount", "is_new_recipient", "txn_count_last_hour",
        "is_unknown_device", "is_collect_request", "suspicious_contact"]
FEATURES = BASE + [f"type_{t}" for t in TXN_TYPES]

def build_features(df: pd.DataFrame) -> pd.DataFrame:
    out = df[BASE].copy()
    for t in TXN_TYPES:
        out[f"type_{t}"] = (df["txn_type"] == t).astype(int)
    return out[FEATURES].astype(float)
