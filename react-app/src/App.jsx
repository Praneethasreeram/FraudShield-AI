
import './App.css'
import TransactionForm from './TransactionForm'
import { useState, useEffect } from 'react'

function TransactionTable({ transactions, loading, error }) {
  const getStatus = (level) => {
    if (level === 'HIGH') return 'fraud'
    if (level === 'MEDIUM') return 'review'
    return 'normal'
  }

  const getStatusLabel = (level) => {
    if (level === 'HIGH') return 'High Risk'
    if (level === 'MEDIUM') return 'Review'
    return 'Normal'
  }

  return (
    <>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>TRANSACTION ID</th>
              <th>SENDER</th>
              <th>RECIPIENT</th>
              <th>AMOUNT</th>
              <th>PAYMENT TYPE</th>
              <th>TIME</th>
              <th>STATUS</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7">Loading transactions...</td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="7">{error}</td>
              </tr>
            ) : transactions.length === 0 ? (
              <tr>
                <td colSpan="7">No transactions found.</td>
              </tr>
            ) : (
              transactions.map((transaction) => (
                <tr key={transaction.transaction_ref}>
                  <td className="transaction-id">
                    {transaction.transaction_ref}
                  </td>

                  <td>{transaction.sender_name}</td>
                  <td>{transaction.recipient_name}</td>

                  <td className="amount">
                    ₹{Number(transaction.amount).toLocaleString('en-IN', {
                      minimumFractionDigits: 2
                    })}
                  </td>

                  <td>
                    <span className="payment-type">
                      {transaction.txn_type.replace('_', ' ')}
                    </span>
                  </td>

                  <td className="time-cell">
                    {new Date(transaction.created_at).toLocaleString('en-IN')}
                  </td>

                  <td>
                    <span className={`status ${getStatus(transaction.risk_level)}`}>
                      <span className="status-dot"></span>
                      {getStatusLabel(transaction.risk_level)}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        Showing {transactions.length} database transactions
        <span>Live database data</span>
      </div>
    </>
  )
}


function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [transactions, setTransactions] = useState([])
const [loading, setLoading] = useState(true)
const [error, setError] = useState('')

useEffect(() => {
  const fetchTransactions = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch('http://127.0.0.1:8000/api/transactions')

      if (!response.ok) {
        throw new Error('Failed to fetch transactions')
      }

      const data = await response.json()
      setTransactions(data.transactions || [])

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  fetchTransactions()
}, [activePage])

  const pageTitles = {
    dashboard: 'Dashboard Overview',
    transaction: 'New Transaction',
    history: 'Transaction History',
    alerts: 'Fraud Alerts'
  }

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">F</div>
          <div>
            <h2>FraudShield</h2>
            <span>AI PAYMENT SECURITY</span>
          </div>
        </div>

        <div className="nav-label">MAIN MENU</div>

        <nav className="sidebar-nav">

          <button
            className={`nav-link ${activePage === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActivePage('dashboard')}
          >
            <span className="nav-icon">▦</span>
            Dashboard
          </button>

          <button
            className={`nav-link ${activePage === 'transaction' ? 'active' : ''}`}
            onClick={() => setActivePage('transaction')}
          >
            <span className="nav-icon">＋</span>
            New Transaction
          </button>

          <button
            className={`nav-link ${activePage === 'history' ? 'active' : ''}`}
            onClick={() => setActivePage('history')}
          >
            <span className="nav-icon">↔</span>
            Transaction History
          </button>

          <button
            className={`nav-link ${activePage === 'alerts' ? 'active' : ''}`}
            onClick={() => setActivePage('alerts')}
          >
            <span className="nav-icon">⚠</span>
            Fraud Alerts
            <span className="nav-badge">3</span>
          </button>

        </nav>

        <div className="sidebar-bottom">

          <div className="security-card">
            <div className="security-icon">✓</div>
            <h4>Security System Active</h4>
            <p>AI monitoring is ready to analyze transactions.</p>
            <span className="online-status">
              <span className="online-dot"></span>
              System Online
            </span>
          </div>

          <div className="profile">
            <div className="avatar">PA</div>
            <div>
              <h4>Fraud Analyst</h4>
              <span>Administrator</span>
            </div>
            <span className="profile-menu">⋮</span>
          </div>

        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Common Header */}
        <header className="topbar">
          <div>
            <h1>{pageTitles[activePage]}</h1>
            <p>
              {activePage === 'dashboard'
                ? 'Monitor transactions and identify suspicious activity.'
                : 'FraudShield AI payment security platform.'}
            </p>
          </div>

          <div className="topbar-right">
            <div className="system-status">
              <span className="online-dot"></span>
              System Active
            </div>

            <button className="notification-btn" aria-label="Notifications">
              ♧
              <span className="notification-dot"></span>
            </button>

            <div className="top-avatar">PA</div>
          </div>
        </header>

        {/* Dashboard Page */}
        {activePage === 'dashboard' && (

          <>
            <section className="welcome-section">
              <div>
                <span className="welcome-label">PAYMENT SECURITY CENTER</span>
                <h2>Welcome to FraudShield AI</h2>
                <p>Your intelligent payment fraud detection and risk monitoring platform.</p>
              </div>

              <div className="welcome-icon">
                <div className="shield">✓</div>
                <span>AI PROTECTION</span>
              </div>
            </section>

            {/* Statistics */}
            <section className="stats-container">

              <div className="stat-card">
                <div className="stat-top">
                  <span className="stat-icon blue">↔</span>
                  <span className="stat-tag">ALL TIME</span>
                </div>
                <p>Total Transactions</p>
                <h2>1,250</h2>
                <span className="stat-description">Transactions analyzed</span>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span className="stat-icon red">⚠</span>
                  <span className="stat-tag red-tag">DETECTED</span>
                </div>
                <p>Fraud Detected</p>
                <h2>48</h2>
                <span className="stat-description">Suspicious transactions</span>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span className="stat-icon orange">◈</span>
                  <span className="stat-tag orange-tag">ATTENTION</span>
                </div>
                <p>High Risk</p>
                <h2>23</h2>
                <span className="stat-description">Require immediate review</span>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span className="stat-icon green">✓</span>
                  <span className="stat-tag green-tag">SAFE</span>
                </div>
                <p>Normal Transactions</p>
                <h2>1,202</h2>
                <span className="stat-description">Classified as normal</span>
              </div>

            </section>

            {/* Recent Transactions */}
            <section className="panel transactions-section">

              <div className="panel-header">
                <div>
                  <h2>Recent Transactions</h2>
                  <p>Latest payment activity across the system</p>
                </div>

                <button
                  className="view-all"
                  onClick={() => setActivePage('history')}
                >
                  View All <span>→</span>
                </button>
              </div>

              
               <TransactionTable
                 transactions={transactions.slice(0, 5)}
                    loading={loading}
                   error={error}
                 />
                  
                 
           

              <div className="table-footer">
                Showing 5 sample transactions
                <span>Demo data</span>
              </div>

            </section>

            {/* Bottom Dashboard */}
            <section className="bottom-grid">

              {/* Fraud Alert */}
              <div className="panel alert-panel">

                <div className="panel-header">
                  <div>
                    <h2>Fraud Alerts</h2>
                    <p>Transactions requiring attention</p>
                  </div>

                  <span className="alert-number">3 ACTIVE</span>
                </div>

                <div className="alert-content">

                  <div className="alert-heading">
                    <div className="alert-symbol">!</div>
                    <div>
                      <h3>Suspicious Transaction Detected</h3>
                      <p>TXN-1002 · Today, 10:38 AM</p>
                    </div>
                    <span className="high-risk-badge">HIGH RISK</span>
                  </div>

                  <div className="alert-details">
                    <div>
                      <span>Sender</span>
                      <strong>Rahul Sharma</strong>
                    </div>
                    <div>
                      <span>Recipient</span>
                      <strong>Unknown Person</strong>
                    </div>
                    <div>
                      <span>Amount</span>
                      <strong>₹15,000.00</strong>
                    </div>
                  </div>

                  <div className="risk-score-section">
                    <div className="risk-score-label">
                      <span>Risk Score</span>
                      <strong>83 <small>/ 100</small></strong>
                    </div>

                    <div className="risk-progress">
                      <div className="risk-progress-fill"></div>
                    </div>
                    <span className="risk-caption">Very high risk detected</span>
                  </div>

                  <div className="alert-reasons">
                    <h4>Detection Reasons</h4>
                    <ul>
                      <li>Payment to a new recipient</li>
                      <li>Multiple transactions in a short period</li>
                      <li>Transaction from an unknown device</li>
                      <li>Payment initiated through a collect request</li>
                      <li>Recipient contact is marked suspicious</li>
                    </ul>
                  </div>

                  <div className="recommended-action">
                    <span className="action-icon">!</span>
                    <div>
                      <strong>Recommended Action</strong>
                      <p>Block the transaction and verify the recipient.</p>
                    </div>
                  </div>

                </div>
              </div>

              {/* System Information */}
              <div className="panel system-panel">

                <div className="panel-header">
                  <div>
                    <h2>Security Monitor</h2>
                    <p>System health and protection</p>
                  </div>
                  <span className="monitor-icon">◈</span>
                </div>

                <div className="monitor-status">
                  <div className="monitor-check">✓</div>
                  <div>
                    <h3>Fraud Detection Active</h3>
                    <p>System is ready for transaction analysis.</p>
                  </div>
                </div>

                <div className="monitor-item">
                  <span>ML Prediction Engine</span>
                  <span className="monitor-value">
                    <span className="online-dot"></span> Ready
                  </span>
                </div>

                <div className="monitor-item">
                  <span>Risk Assessment</span>
                  <span className="monitor-value">
                    <span className="online-dot"></span> Active
                  </span>
                </div>

                <div className="monitor-item">
                  <span>Database</span>
                  <span className="monitor-value">
                    <span className="online-dot"></span> Connected
                  </span>
                </div>

                <div className="monitor-footer">
                  <span>FraudShield AI</span>
                  <span>Prototype v1.0</span>
                </div>

              </div>

            </section>

          </>
        )}

        {/* New Transaction Page */}
        {activePage === 'transaction' && (
          <TransactionForm />
        )}

        {/* Transaction History Page */}
       {activePage === 'history' && (
  <section className="panel">
    <div className="panel-header">
      <div>
        <h2>Transaction History</h2>
        <p>All transactions analyzed by FraudShield AI.</p>
      </div>
    </div>

    <TransactionTable
      transactions={transactions}
      loading={loading}
      error={error}
    />
  </section>
)}

        {/* Fraud Alerts Page */}
        {activePage === 'alerts' && (
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2>Fraud Alerts</h2>
                <p>Review transactions flagged as suspicious.</p>
              </div>
            </div>
            <p>Fraud alerts will be loaded from the database in the next step.</p>
          </section>
        )}

        <footer className="footer">
          <span>© 2026 FraudShield AI</span>
          <span>AI-powered payment risk monitoring</span>
        </footer>

      </main>
    </div>
  )
}

export default App
