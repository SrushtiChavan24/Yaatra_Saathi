import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useWallet } from '../contexts/WalletContext';
import { useAuth } from '../contexts/AuthContext';
import { bookingAPI, paymentAPI } from '../utils/api';
import './Payment.css';

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const { addFunds } = useWallet();
  const { user } = useAuth();

  const state = location.state || {};
  const total = state.total || 0;
  const subtotal = state.subtotal || total;
  const discountAmount = state.discountAmount || 0;
  const items = state.items || [];
  const mode = state.mode || 'cart-checkout';

  const [method, setMethod] = React.useState('upi');
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [formData, setFormData] = React.useState({
    upiId: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    bank: ''
  });
  const [errors, setErrors] = React.useState({});

  const validateUPI = (upiId) => {
    // UPI ID format: name@provider (e.g., name@paytm, name@ybl, name@upi)
    const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
    return upiRegex.test(upiId);
  };

  const validateCardNumber = (cardNumber) => {
    // Remove spaces and check if it's 13-19 digits
    const cleaned = cardNumber.replace(/\s/g, '');
    if (!/^\d{13,19}$/.test(cleaned)) return false;
    // Luhn algorithm check
    let sum = 0;
    let isEven = false;
    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned[i]);
      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      isEven = !isEven;
    }
    return sum % 10 === 0;
  };

  const validateExpiry = (expiry) => {
    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    if (!expiryRegex.test(expiry)) return false;
    const [month, year] = expiry.split('/');
    const expDate = new Date(2000 + parseInt(year), parseInt(month) - 1);
    return expDate > new Date();
  };

  const validateCVV = (cvv) => {
    return /^\d{3,4}$/.test(cvv);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (method === 'upi') {
      if (!formData.upiId.trim()) {
        newErrors.upiId = 'UPI ID is required';
      } else if (!validateUPI(formData.upiId)) {
        newErrors.upiId = 'Invalid UPI ID format. Use format: name@provider (e.g., name@paytm, name@ybl)';
      }
    }

    if (method === 'card') {
      if (!formData.cardNumber.trim()) {
        newErrors.cardNumber = 'Card number is required';
      } else if (!validateCardNumber(formData.cardNumber)) {
        newErrors.cardNumber = 'Invalid card number. Please check and try again.';
      }
      if (!formData.expiry.trim()) {
        newErrors.expiry = 'Expiry date is required';
      } else if (!validateExpiry(formData.expiry)) {
        newErrors.expiry = 'Invalid or expired date. Use format MM/YY';
      }
      if (!formData.cvv.trim()) {
        newErrors.cvv = 'CVV is required';
      } else if (!validateCVV(formData.cvv)) {
        newErrors.cvv = 'Invalid CVV. Must be 3-4 digits';
      }
    }

    if (method === 'netbanking' && !formData.bank) {
      newErrors.bank = 'Please select a bank';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsProcessing(true);
    
    try {
      // Save payment and booking history if user is authenticated
      if (user?._id && mode !== 'wallet-topup') {
        try {
          // Create payment record
          const paymentData = {
            userId: user._id,
            bookingId: null, // Will be set after booking creation
            amount: total,
            paymentMethod: method,
            paymentDetails: {
              upiId: method === 'upi' ? formData.upiId : undefined,
              cardLast4: method === 'card' ? formData.cardNumber.slice(-4) : undefined,
              bankName: method === 'netbanking' ? formData.bank : undefined
            }
          };
          
          const paymentResult = await paymentAPI.createPayment(paymentData);
          
          // Create booking record
          const bookingData = {
            userId: user._id,
            items: items.map(item => ({
              itemId: item.id,
              type: item.type,
              title: item.title,
              subtitle: item.subtitle,
              quantity: item.quantity,
              price: item.price,
              metadata: item.meta || {}
            })),
            subtotal,
            discount: discountAmount,
            total,
            couponCode: state.couponCode,
            paymentMethod: method,
            paymentId: paymentResult.payment.paymentId
          };
          
          await bookingAPI.createBooking(bookingData);
        } catch (historyError) {
          console.error('Error saving payment/booking history:', historyError);
          // Continue with payment even if history saving fails
        }
      }
      
      setTimeout(() => {
        setIsProcessing(false);
        setSuccess(true);
        if (mode === 'wallet-topup') {
          addFunds(total);
          setTimeout(() => {
            navigate('/wallet');
          }, 1500);
        } else {
          clearCart();
          setTimeout(() => {
            navigate('/planner');
          }, 1800);
        }
      }, 1200);
    } catch (error) {
      console.error('Payment processing error:', error);
      setIsProcessing(false);
      setErrors({ general: 'Payment processing failed. Please try again.' });
    }
  };

  return (
    <div className="payment-page-container">
      <div className="payment-header">
        <h1>💳 Secure Payment</h1>
        <p>
          {mode === 'wallet-topup'
            ? 'Add money to your Yaatra Wallet using the demo payment gateway.'
            : 'Complete your booking with our demo payment gateway.'}
        </p>
      </div>

      <div className="payment-layout">
        <div className="payment-summary-card">
          <h2>Booking Summary</h2>
          <div className="payment-summary-list">
            {items.slice(0, 4).map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="payment-item-row"
              >
                <div>
                  <p className="payment-item-title">{item.title}</p>
                  {item.subtitle && (
                    <p className="payment-item-subtitle">{item.subtitle}</p>
                  )}
                  <p className="payment-item-meta">
                    Qty: {item.quantity} · ₹{item.price.toLocaleString()}
                  </p>
                </div>
                <strong>
                  ₹{(item.price * item.quantity).toLocaleString()}
                </strong>
              </div>
            ))}
            {items.length > 4 && (
              <p className="payment-more-items">
                + {items.length - 4} more item
                {items.length - 4 > 1 ? 's' : ''}
              </p>
            )}
          </div>

          <div className="payment-total-block">
            <div className="payment-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString()}</span>
            </div>
            <div className="payment-row">
              <span>Discount</span>
              <span className={discountAmount ? 'discount-text' : ''}>
                {discountAmount
                  ? `-₹${discountAmount.toLocaleString()}`
                  : '₹0'}
              </span>
            </div>
            <div className="payment-row payment-row-total">
              <span>Amount Payable</span>
              <span>₹{total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <form className="payment-method-card" onSubmit={handlePay}>
          <h2>Select Payment Method</h2>
          <div className="payment-method-options">
            <label className={method === 'upi' ? 'selected' : ''}>
              <input
                type="radio"
                name="method"
                value="upi"
                checked={method === 'upi'}
                onChange={() => setMethod('upi')}
              />
              <span>UPI (GPay, PhonePe, Paytm)</span>
            </label>
            <label className={method === 'card' ? 'selected' : ''}>
              <input
                type="radio"
                name="method"
                value="card"
                checked={method === 'card'}
                onChange={() => setMethod('card')}
              />
              <span>Credit / Debit Card</span>
            </label>
            <label className={method === 'netbanking' ? 'selected' : ''}>
              <input
                type="radio"
                name="method"
                value="netbanking"
                checked={method === 'netbanking'}
                onChange={() => setMethod('netbanking')}
              />
              <span>Net Banking</span>
            </label>
          </div>

          {method === 'upi' && (
            <div className="payment-input-group">
              <label>UPI ID</label>
              <input 
                type="text" 
                placeholder="yourname@paytm or yourname@ybl" 
                value={formData.upiId}
                onChange={(e) => handleInputChange('upiId', e.target.value)}
                className={errors.upiId ? 'error' : ''}
              />
              {errors.upiId && <span className="error-message">{errors.upiId}</span>}
              <small className="input-hint">Format: name@provider (e.g., john@paytm, jane@ybl, user@upi)</small>
            </div>
          )}

          {method === 'card' && (
            <>
              <div className="payment-input-group">
                <label>Card Number</label>
                <input 
                  type="text" 
                  placeholder="1234 5678 9012 3456" 
                  value={formData.cardNumber}
                  onChange={(e) => {
                    let value = e.target.value.replace(/\s/g, '');
                    if (value.length <= 16) {
                      value = value.match(/.{1,4}/g)?.join(' ') || value;
                      handleInputChange('cardNumber', value);
                    }
                  }}
                  maxLength="19"
                  className={errors.cardNumber ? 'error' : ''}
                />
                {errors.cardNumber && <span className="error-message">{errors.cardNumber}</span>}
                <small className="input-hint">Enter 13-19 digit card number</small>
              </div>
              <div className="payment-card-row">
                <div className="payment-input-group">
                  <label>Expiry</label>
                  <input 
                    type="text" 
                    placeholder="MM/YY" 
                    value={formData.expiry}
                    onChange={(e) => {
                      let value = e.target.value.replace(/\D/g, '');
                      if (value.length >= 2) {
                        value = value.substring(0, 2) + '/' + value.substring(2, 4);
                      }
                      if (value.length <= 5) {
                        handleInputChange('expiry', value);
                      }
                    }}
                    maxLength="5"
                    className={errors.expiry ? 'error' : ''}
                  />
                  {errors.expiry && <span className="error-message">{errors.expiry}</span>}
                </div>
                <div className="payment-input-group">
                  <label>CVV</label>
                  <input 
                    type="password" 
                    placeholder="***" 
                    value={formData.cvv}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').substring(0, 4);
                      handleInputChange('cvv', value);
                    }}
                    maxLength="4"
                    className={errors.cvv ? 'error' : ''}
                  />
                  {errors.cvv && <span className="error-message">{errors.cvv}</span>}
                </div>
              </div>
            </>
          )}

          {method === 'netbanking' && (
            <div className="payment-input-group">
              <label>Select Bank</label>
              <select 
                value={formData.bank}
                onChange={(e) => handleInputChange('bank', e.target.value)}
                className={errors.bank ? 'error' : ''}
              >
                <option value="">Choose bank</option>
                <option value="hdfc">HDFC Bank</option>
                <option value="icici">ICICI Bank</option>
                <option value="sbi">SBI</option>
                <option value="axis">Axis Bank</option>
              </select>
              {errors.bank && <span className="error-message">{errors.bank}</span>}
            </div>
          )}

          <button
            type="submit"
            className="payment-pay-btn"
            disabled={isProcessing || total <= 0}
          >
            {isProcessing ? 'Processing...' : `Pay ₹${total.toLocaleString()}`}
          </button>

          {success && (
            <p className="payment-success">
              Payment successful! Redirecting to your trips...
            </p>
          )}

          <p className="payment-note">
            This is a demo payment gateway for the Yaatra Saathi prototype. No
            real money is charged.
          </p>
        </form>
      </div>
    </div>
  );
};

export default Payment;


