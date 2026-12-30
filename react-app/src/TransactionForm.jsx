
import { useState } from 'react'

function TransactionForm() {
  const [formData, setFormData] = useState({
    sender_name: '',
    recipient_name: '',
    recipient_id: '',
    amount: '',
    txn_type: 'UPI',
    is_new_recipient: 0,
    txn_count_last_hour: 1,
    is_unknown_device: 0,
    is_collect_request: 0,
    suspicious_contact: 0
  })

  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    const numericFields = [
      'amount',
      'txn_count_last_hour',
      'is_new_recipient',
      'is_unknown_device',
      'is_collect_request',
      'suspicious_contact'
    ]

    setFormData({
      ...formData,
      [name]: numericFields.includes(name) ? Number(value) : value
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch('http://127.0.0.1:8000/api/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail
            ? JSON.stringify(data.detail)
            : 'Transaction analysis failed'
        )
      }

      setResult(data)
    } catch (err) {
      setError(err.message || 'Unable to connect to the backend.')
    } finally {
      setLoading(false)
    }
  }

  const riskClass = result?.risk_level?.toLowerCase() || ''

  return (
    <div className="transaction-page">

      <div className="transaction-heading">
        <div>
          <h2>New Transaction</h2>
          <p>Enter payment details to analyze potential fraud risk.</p>
        </div>
        <span className="secure-tag">🔒 Secure Analysis</span>
      </div>

      <form onSubmit={handleSubmit} className="transaction-form">

        <section className="form-section">
          <div className="section-heading">
            <span className="section-icon">💳</span>
            <div>
              <h3>Payment Details</h3>
              <p>Enter the basic information about the transaction.</p>
            </div>
          </div>

          <div className="form-grid">

            <div className="form-group">
              <label>Sender Name</label>
              <input
                name="sender_name"
                value={formData.sender_name}
                onChange={handleChange}
                placeholder="Enter sender name"
                required
              />
            </div>

            <div className="form-group">
              <label>Recipient Name</label>
              <input
                name="recipient_name"
                value={formData.recipient_name}
                onChange={handleChange}
                placeholder="Enter recipient name"
                required
              />
            </div>

            <div className="form-group">
              <label>Recipient ID</label>
              <input
                name="recipient_id"
                value={formData.recipient_id}
                onChange={handleChange}
                placeholder="UPI ID or account number"
                required
              />
            </div>

            <div className="form-group">
              <label>Amount (₹)</label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Payment Type</label>
              <select
                name="txn_type"
                value={formData.txn_type}
                onChange={handleChange}
              >
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="WALLET">Wallet</option>
              </select>
            </div>

          </div>
        </section>

        <section className="form-section">
          <div className="section-heading">
            <span className="section-icon">🛡️</span>
            <div>
              <h3>Fraud Detection Indicators</h3>
              <p>Provide details that help identify suspicious activity.</p>
            </div>
          </div>

          <div className="form-grid">

            <div className="form-group">
              <label>Is this a new recipient?</label>
              <select
                name="is_new_recipient"
                value={formData.is_new_recipient}
                onChange={handleChange}
              >
                <option value={0}>No</option>
                <option value={1}>Yes</option>
              </select>
            </div>

            <div className="form-group">
              <label>Transactions in the last hour</label>
              <input
                type="number"
                name="txn_count_last_hour"
                min="0"
                value={formData.txn_count_last_hour}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Unknown device?</label>
              <select
                name="is_unknown_device"
                value={formData.is_unknown_device}
                onChange={handleChange}
              >
                <option value={0}>No</option>
                <option value={1}>Yes</option>
              </select>
            </div>

            <div className="form-group">
              <label>Is this a collect request?</label>
              <select
                name="is_collect_request"
                value={formData.is_collect_request}
                onChange={handleChange}
              >
                <option value={0}>No</option>
                <option value={1}>Yes</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label>Is the recipient contact suspicious?</label>
              <select
                name="suspicious_contact"
                value={formData.suspicious_contact}
                onChange={handleChange}
              >
                <option value={0}>No</option>
                <option value={1}>Yes</option>
              </select>
            </div>

          </div>
        </section>

        <div className="form-submit-area">
          <p>Your transaction details will be analyzed by the fraud detection system.</p>
          <button type="submit" disabled={loading} className="analyze-button">
            {loading ? 'Analyzing Transaction...' : 'Analyze Transaction →'}
          </button>
        </div>

      </form>

      {error && (
        <div className="error-message">
          <strong>Analysis Error</strong>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <section className={`prediction-result ${riskClass}`}>

          <div className="result-heading">
            <div>
              <span className="result-label">TRANSACTION ANALYSIS</span>
              <h2>Analysis Result</h2>
              <p>Reference: {result.transaction_ref}</p>
            </div>

            <span className={`risk-badge ${riskClass}`}>
              {result.risk_level} RISK
            </span>
          </div>

          <div className="result-metrics">
            <div className="result-metric">
              <span>Risk Score</span>
              <strong>{result.risk_score}/100</strong>
            </div>

            <div className="result-metric">
              <span>Fraud Probability</span>
              <strong>{(result.fraud_probability * 100).toFixed(2)}%</strong>
            </div>

            <div className="result-metric">
              <span>Rule Score</span>
              <strong>{result.rule_score}</strong>
            </div>
          </div>

          <div className="decision-panel">
            <span>System Decision</span>
            <h3>{result.decision}</h3>
          </div>

          <div className="result-details">
            <h3>Why was this decision made?</h3>

            {result.reasons?.length > 0 ? (
              <ul>
                {result.reasons.map((reason, index) => (
                  <li key={index}>{reason}</li>
                ))}
              </ul>
            ) : (
              <p>No suspicious indicators detected by the rules.</p>
            )}
          </div>

          <div className="recommendation-panel">
            <h3>Recommended Action</h3>
            <p>{result.recommended_action}</p>
          </div>

          <div className="alert-status">
            <span>Fraud Alert Created</span>
            <strong>{result.alert_created ? 'Yes' : 'No'}</strong>
          </div>

          <p className="result-disclaimer">
            This is a risk assessment recommendation, not an automatic payment block.
          </p>

        </section>
      )}

    </div>
  )
}

export default TransactionForm
