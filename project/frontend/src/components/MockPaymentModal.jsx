import { useState } from 'react';
import './MockPaymentModal.css';
const API_BASE = 'http://localhost:4000/api';

export default function MockPaymentModal({ request, onClose, onPaymentSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showMockPayment, setShowMockPayment] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState(null);

  const handleCreateOrder = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('employeeToken');

      // Create order
      const orderResponse = await fetch(`${API_BASE}/payments/create-order`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ requestId: request._id })
      });

      if (!orderResponse.ok) {
        const data = await orderResponse.json();
        throw new Error(data.error || 'Failed to create order');
      }

      const orderData = await orderResponse.json();
      setPaymentDetails(orderData);
      setShowMockPayment(true);
      setLoading(false);

    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleMockPayment = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('employeeToken');

      // Simulate payment verification
      const verifyResponse = await fetch(`${API_BASE}/payments/verify-payment`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderId: paymentDetails.orderId,
          paymentId: paymentDetails.paymentId
        })
      });

      if (!verifyResponse.ok) {
        throw new Error('Payment verification failed');
      }

      const verifyData = await verifyResponse.json();
      
      alert('✅ Mock Payment Successful!\n\nYou can now access the certificate.');
      onPaymentSuccess(verifyData);
      onClose();

    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="payment-modal-overlay" onClick={onClose}>
      <div className="payment-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="payment-modal-header">
          <h2>{showMockPayment ? 'Mock Payment' : 'Payment Required'}</h2>
          <button className="modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="payment-modal-body">
          {!showMockPayment ? (
            <>
              <div className="payment-info-card">
                <div className="certificate-info">
                  <h3>Certificate Details</h3>
                  <div className="info-row">
                    <span className="label">Student Name:</span>
                    <span className="value">{request.studentName}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Roll Number:</span>
                    <span className="value">{request.studentRollNumber}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Branch:</span>
                    <span className="value">{request.studentBranch}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Year:</span>
                    <span className="value">{request.yearOfPassOut}</span>
                  </div>
                </div>

                <div className="payment-amount-section">
                  <div className="amount-label">Amount to Pay</div>
                  <div className="amount-value">₹500</div>
                  <div className="amount-note">One-time payment for certificate access</div>
                </div>

                <div className="payment-features">
                  <div className="feature-item">
                    <span className="feature-icon">✓</span>
                    <span>Instant certificate access after payment</span>
                  </div>
                  <div className="feature-item">
                    <span className="feature-icon">✓</span>
                    <span>Valid for 24 hours</span>
                  </div>
                  <div className="feature-item">
                    <span className="feature-icon">✓</span>
                    <span>Secure payment</span>
                  </div>
                </div>
              </div>

              <div className="dev-mode-notice">
                <span className="dev-icon">🔧</span>
                <strong>Development Mode:</strong> This is a mock payment system for testing. No real payment required.
              </div>

              {error && (
                <div className="payment-error">
                  {error}
                </div>
              )}

              <button 
                className="pay-now-btn"
                onClick={handleCreateOrder}
                disabled={loading}
              >
                {loading ? 'Processing...' : '💳 Proceed to Mock Payment'}
              </button>
            </>
          ) : (
            <>
              <div className="mock-payment-screen">
                <div className="mock-payment-header">
                  <div className="mock-logo">🏦 Mock Payment Gateway</div>
                  <div className="mock-subtitle">Development Mode - Test Payment</div>
                </div>

                <div className="mock-payment-details">
                  <div className="mock-detail-row">
                    <span>Order ID:</span>
                    <code>{paymentDetails.orderId}</code>
                  </div>
                  <div className="mock-detail-row">
                    <span>Amount:</span>
                    <strong className="mock-amount">₹{paymentDetails.amount}</strong>
                  </div>
                  <div className="mock-detail-row">
                    <span>Currency:</span>
                    <span>{paymentDetails.currency}</span>
                  </div>
                </div>

                <div className="mock-payment-info">
                  <div className="mock-info-icon">ℹ️</div>
                  <p>
                    This is a simulated payment for development testing. 
                    Click "Complete Payment" to simulate successful payment without any charges.
                  </p>
                </div>

                <div className="mock-test-cards">
                  <h4>Test Scenarios:</h4>
                  <div className="test-card-option">
                    <span className="test-card-label">✅ Success:</span>
                    <span>Click "Complete Payment"</span>
                  </div>
                  <div className="test-card-option">
                    <span className="test-card-label">❌ Failure:</span>
                    <span>Close this window</span>
                  </div>
                </div>

                {error && (
                  <div className="payment-error">
                    {error}
                  </div>
                )}

                <div className="mock-payment-actions">
                  <button 
                    className="mock-pay-btn"
                    onClick={handleMockPayment}
                    disabled={loading}
                  >
                    {loading ? 'Processing...' : '✅ Complete Mock Payment'}
                  </button>
                  <button 
                    className="mock-cancel-btn"
                    onClick={onClose}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="secure-payment-note">
            <span className="lock-icon">🔒</span>
            Mock payment for development testing only
          </div>
        </div>
      </div>
    </div>
  );
}
