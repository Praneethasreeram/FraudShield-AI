from sqlalchemy import desc
import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.transaction import TransactionRequest
from app.services.prediction import predict_transaction
from app.services.risk_assessment import assess_risk
from app.models import Transaction, AnalysisResult, FraudAlert

router = APIRouter()


@router.post("/api/predict")
def predict(
    transaction: TransactionRequest,
    db: Session = Depends(get_db)
):
    # 1. Generate a unique transaction reference
    txn_ref = uuid.uuid4().hex[:24]

    # 2. Get ML prediction
    prediction = predict_transaction(transaction)

    # 3. Calculate overall risk
    risk = assess_risk(
        transaction,
        prediction["fraud_probability"]
    )

    # 4. Prepare transaction database record
    new_transaction = Transaction(
        txn_ref=txn_ref,
        sender_name=transaction.sender_name,
        recipient_name=transaction.recipient_name,
        recipient_id=transaction.recipient_id,
        amount=transaction.amount,
        txn_type=transaction.txn_type,
        is_new_recipient=transaction.is_new_recipient,
        txn_count_last_hour=transaction.txn_count_last_hour,
        is_unknown_device=transaction.is_unknown_device,
        is_collect_request=transaction.is_collect_request,
        suspicious_contact=transaction.suspicious_contact
    )

    try:
        # 5. Save transaction first
        db.add(new_transaction)
        db.flush()

        # 6. Save analysis using the transaction ID
        analysis = AnalysisResult(
            transaction_id=new_transaction.id,
            ml_probability=prediction["fraud_probability"],
            rule_score=risk["rule_score"],
            risk_score=risk["risk_score"],
            risk_level=risk["risk_level"],
            model_prediction=prediction["is_fraud"],
            reasons=risk["reasons"],
            recommended_action=risk["recommended_action"],
            model_version="fraudshield-rf-v1",
            status="COMPLETED"
        )

        db.add(analysis)
        db.flush()

        # 7. Create alert for medium/high risk
        alert_created = False

        if risk["risk_level"] in ["MEDIUM", "HIGH"]:
            alert = FraudAlert(
                analysis_id=analysis.id,
                severity=risk["risk_level"]
            )

            db.add(alert)
            alert_created = True

        # 8. Commit all database changes together
        db.commit()

    except Exception:
        db.rollback()
        raise

    # 9. Return the complete result
    return {
        "transaction_ref": txn_ref,
        "fraud_probability": prediction["fraud_probability"],
        "is_fraud": prediction["is_fraud"],
        "decision": prediction["decision"],
        "risk_score": risk["risk_score"],
        "risk_level": risk["risk_level"],
        "rule_score": risk["rule_score"],
        "reasons": risk["reasons"],
        "recommended_action": risk["recommended_action"],
        "alert_created": alert_created
    }

@router.get("/api/transactions")
def get_transactions(db: Session = Depends(get_db)):

    results = (
        db.query(Transaction, AnalysisResult)
        .join(
            AnalysisResult,
            Transaction.id == AnalysisResult.transaction_id
        )
        .order_by(desc(Transaction.created_at))
        .all()
    )

    transactions = []

    for transaction, analysis in results:
        transactions.append({
            "transaction_ref": transaction.txn_ref,
            "sender_name": transaction.sender_name,
            "recipient_name": transaction.recipient_name,
            "recipient_id": transaction.recipient_id,
            "amount": float(transaction.amount),
            "txn_type": transaction.txn_type,
            "risk_score": analysis.risk_score,
            "risk_level": analysis.risk_level,
            "fraud_probability": float(analysis.ml_probability),
            "decision": (
                "FRAUD" if analysis.model_prediction else "NORMAL"
            ),
            "created_at": transaction.created_at.isoformat()
        })

    return {
        "total": len(transactions),
        "transactions": transactions
    }

