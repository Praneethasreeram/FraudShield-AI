"""Creates SYNTHETIC transactions. The fraud rules here are our assumptions."""
from pathlib import Path
import numpy as np
import pandas as pd

rng = np.random.default_rng(42)
n = 30000
df = pd.DataFrame({
    "amount": np.clip(rng.lognormal(7.3, 1.3, n), 1, 500000).round(2),
    "txn_type": rng.choice(["UPI", "BANK_TRANSFER", "WALLET"], n, p=[.7, .15, .15]),
    "is_new_recipient": rng.binomial(1, .22, n),
    "txn_count_last_hour": np.clip(rng.poisson(1.0, n) + rng.binomial(1, .04, n) * rng.integers(3, 10, n), 0, 30),
    "is_unknown_device": rng.binomial(1, .08, n),
    "is_collect_request": rng.binomial(1, .10, n),
    "suspicious_contact": rng.binomial(1, .06, n),
})
high = (df.amount > 20000).astype(int)
z = (-4.6 + 1.8 * df.is_new_recipient + 1.6 * high + 1.8 * df.is_unknown_device
     + 1.0 * df.is_collect_request + 2.8 * df.suspicious_contact
     + 1.8 * (df.txn_count_last_hour >= 5)
     + 2.0 * df.is_collect_request * df.is_new_recipient
     + 2.0 * df.suspicious_contact * high)
df["is_fraud"] = rng.binomial(1, 1 / (1 + np.exp(-z)))

out = Path(__file__).parent / "dataset" / "transactions.csv"
df.to_csv(out, index=False)
print(f"Saved {n} rows, fraud rate {df.is_fraud.mean():.2%}")
