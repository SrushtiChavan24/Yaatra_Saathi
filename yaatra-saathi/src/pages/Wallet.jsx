import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../contexts/WalletContext';
import './Wallet.css';

const Wallet = () => {
  const { balance } = useWallet();
  const [amount, setAmount] = useState(500);
  const navigate = useNavigate();

  const handleAddMoney = (e) => {
    e.preventDefault();
    const value = Number(amount) || 0;
    if (value <= 0) return;

    navigate('/payment', {
      state: {
        mode: 'wallet-topup',
        total: value,
        subtotal: value,
        discountAmount: 0,
        items: [],
      },
    });
  };

  return (
    <div className="wallet-page-container">
      <div className="wallet-card">
        <h1>💳 Yaatra Wallet</h1>
        <p className="wallet-balance-label">Current Balance</p>
        <p className="wallet-balance">₹{balance.toLocaleString()}</p>

        <form onSubmit={handleAddMoney} className="wallet-form">
          <label htmlFor="amount">Add Money</label>
          <input
            id="amount"
            type="number"
            min="100"
            step="50"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button type="submit">Add via Payment Gateway</button>
        </form>

        <p className="wallet-note">
          Use your wallet balance at checkout on the cart page to pay for your bookings.
        </p>
      </div>
    </div>
  );
};

export default Wallet;


