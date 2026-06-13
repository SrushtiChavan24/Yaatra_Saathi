import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useWallet } from '../contexts/WalletContext';
import './Cart.css';

const Cart = () => {
  const navigate = useNavigate();
  const {
    items,
    removeFromCart,
    updateQuantity,
    clearCart,
    couponCode,
    applyCoupon,
    totals,
  } = useCart();
  const { balance: walletBalance, spendFunds } = useWallet();

  const [couponInput, setCouponInput] = React.useState(couponCode || '');
  const [couponMessage, setCouponMessage] = React.useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    applyCoupon(code);
    if (!code) {
      setCouponMessage('');
      return;
    }
    if (code === 'SAVE10') {
      setCouponMessage('Coupon applied! You saved 10% on your cart.');
    } else if (code === 'SAVE20') {
      setCouponMessage('Great! SAVE20 applied for 20% discount.');
    } else {
      setCouponMessage('Invalid coupon code. Try SAVE10 or SAVE20.');
    }
  };

  const handleCheckout = () => {
    navigate('/payment', {
      state: {
        total: totals.total,
        subtotal: totals.subtotal,
        discountAmount: totals.discountAmount,
        items,
      },
    });
  };

  const handleWalletPay = async () => {
    if (!hasItems || totals.total <= 0) return;
    const ok = await spendFunds(totals.total);
    if (!ok) {
      alert('Insufficient wallet balance. Please add money to your wallet first.');
      return;
    }
    clearCart();
    alert('Payment completed using wallet!');
    navigate('/planner');
  };

  const hasItems = items && items.length > 0;

  return (
    <div className="cart-page-container">
      <div className="cart-header">
        <h1>🛒 Your Cart</h1>
        <p>Review your selected hotels, travel options and packages before checkout.</p>
      </div>

      {!hasItems && (
        <div className="cart-empty">
          <div className="cart-empty-icon">📚</div>
          <h2>Your cart is empty</h2>
          <p>Add hotels or travel packages to your cart to continue.</p>
          <button
            className="cart-primary-btn"
            onClick={() => navigate('/travel')}
          >
            Explore Travel Options
          </button>
        </div>
      )}

      {hasItems && (
        <div className="cart-layout">
          <div className="cart-items-section">
            {items.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="cart-item-card"
              >
                <div className="cart-item-main">
                  <div className="cart-item-info">
                    <h3>{item.title}</h3>
                    {item.subtitle && (
                      <p className="cart-item-subtitle">{item.subtitle}</p>
                    )}
                    <span className="cart-item-tag">
                      {item.type === 'hotel'
                        ? 'Hotel'
                        : item.type === 'travel-destination'
                        ? 'Destination'
                        : item.type === 'travel-package'
                        ? 'Package'
                        : 'Booking'}
                    </span>
                  </div>
                  <div className="cart-item-price">
                    <span className="price-label">Price</span>
                    <span className="price-value">
                      ₹{item.price.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="cart-item-footer">
                  <div className="cart-quantity-controls">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.id, item.type, item.quantity - 1)
                      }
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.id, item.type, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="cart-remove-btn"
                    onClick={() => removeFromCart(item.id, item.type)}
                  >
                    Remove
                  </button>
                  <div className="cart-line-total">
                    <span>Total</span>
                    <strong>
                      ₹{(item.price * item.quantity).toLocaleString()}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary-section">
            <div className="cart-summary-card">
              <h2>Order Summary</h2>
              <div className="cart-summary-row">
                <span>Subtotal</span>
                <span>₹{totals.subtotal.toLocaleString()}</span>
              </div>
              <div className="cart-summary-row">
                <span>Discount</span>
                <span className={totals.discountAmount ? 'discount-text' : ''}>
                  {totals.discountAmount
                    ? `-₹${totals.discountAmount.toLocaleString()} (${
                        totals.discountPercent
                      }%)`
                    : '₹0'}
                </span>
              </div>
              <div className="cart-summary-row cart-summary-total">
                <span>Grand Total</span>
                <span>₹{totals.total.toLocaleString()}</span>
              </div>

              <div className="cart-summary-row">
                <span>Wallet Balance</span>
                <span>₹{walletBalance.toLocaleString()}</span>
              </div>

              <form className="cart-coupon-form" onSubmit={handleApplyCoupon}>
                <label htmlFor="coupon">Coupon code</label>
                <div className="cart-coupon-input-row">
                  <input
                    id="coupon"
                    type="text"
                    placeholder="Enter coupon (e.g. SAVE10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                  <button type="submit">Apply</button>
                </div>
                {couponMessage && (
                  <p className="cart-coupon-message">{couponMessage}</p>
                )}
              </form>

              <button
                className="cart-primary-btn"
                onClick={handleCheckout}
                disabled={!hasItems}
              >
                Book All &amp; Pay
              </button>

              <button
                type="button"
                className="cart-secondary-btn"
                onClick={handleWalletPay}
                disabled={!hasItems || walletBalance < totals.total}
              >
                Pay from Wallet
              </button>

              <button
                type="button"
                className="cart-secondary-btn"
                onClick={clearCart}
              >
                Clear Cart
              </button>

              <p className="cart-note">
                Payments are processed securely via a demo gateway. This is a
                sample flow for your travel bookings.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;


