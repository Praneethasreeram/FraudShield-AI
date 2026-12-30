# FraudShield AI (hackathon prototype)
Simulated transactions only. Not a certified fraud detection system; no real payments or bank links.

## Architecture
Browser (HTML/CSS/JS) --fetch--> FastAPI routes --> services (rules + Random Forest) --> MySQL

- ML probability: calibrated Random Forest output.
- Rule indicators: named scam checks that produce the plain-language reasons.
- Final score (Stage 4): the higher of the ML score and the rule score, both shown separately.
- Bands: LOW 0-34, MEDIUM 35-69, HIGH 70-100.

## Files
- database/schema.sql: MySQL tables
- backend/app/config.py: reads .env
- backend/app/database.py: SQLAlchemy engine and sessions
- backend/app/ml/features.py: one feature definition shared by training and API
- ml_training/generate_data.py, train_model.py, evaluate_model.py
- Coming: models/, schemas/, routes/, services/, main.py (Stage 4); frontend/ (Stage 5)

## Setup (Windows PowerShell, from the project root)
    python -m venv .venv
    .\.venv\Scripts\Activate.ps1      # if blocked: Set-ExecutionPolicy -Scope Process RemoteSigned
    pip install -r backend\requirements.txt
    Copy-Item backend\.env.example backend\.env    # then edit it
    cmd /c "mysql -u root -p < database\schema.sql"
    python ml_training\generate_data.py
    python ml_training\train_model.py
    python ml_training\evaluate_model.py

Create the app's MySQL user (in the mysql shell, with your own password):

    CREATE USER 'fraudshield'@'localhost' IDENTIFIED BY '<your password>';
    GRANT SELECT, INSERT, UPDATE ON fraudshield_db.* TO 'fraudshield'@'localhost';

## Data and limitations
The data is SYNTHETIC. Public sets such as ULB credit card fraud (anonymised PCA columns)
and PaySim (simulated mobile money) lack collect-request, scam-call and device fields.
The metrics show how well the model learned our generator, not real-world accuracy.

## Why precision and recall
With about 1 fraud in 17, calling everything safe is about 94% accurate and catches nothing.
Recall = share of frauds caught. Precision = share of alerts that are truly fraud.
