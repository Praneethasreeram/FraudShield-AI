
def assess_risk(transaction, fraud_probability):

    rule_score = 0
    reasons = []

    if transaction.is_new_recipient:
        rule_score += 20
        reasons.append("Payment to a new recipient")

    if transaction.txn_count_last_hour >= 5:
        rule_score += 20
        reasons.append("Multiple transactions in a short period")

    if transaction.is_unknown_device:
        rule_score += 20
        reasons.append("Transaction from an unknown device")

    if transaction.is_collect_request:
        rule_score += 25
        reasons.append("Payment initiated through a collect request")

    if transaction.suspicious_contact:
        rule_score += 25
        reasons.append("Recipient contact is marked suspicious")

    # Calculate scores for EVERY transaction
    rule_score = min(rule_score, 100)

    risk_score = round(
        0.7 * fraud_probability * 100 +
        0.3 * rule_score
    )

    if risk_score >= 70:
        risk_level = "HIGH"
        recommended_action = "Block the transaction and verify the recipient."

    elif risk_score >= 40:
        risk_level = "MEDIUM"
        recommended_action = "Ask the user to verify the transaction."

    else:
        risk_level = "LOW"
        recommended_action = "Transaction appears normal. Proceed with caution."

    return {
        "rule_score": rule_score,
        "risk_score": risk_score,
        "risk_level": risk_level,
        "reasons": reasons,
        "recommended_action": recommended_action
    }
