import React, { createContext, useContext, useState } from 'react';
import { useAuth } from './AuthContext';
import { userAPI } from '../utils/api';

const WalletContext = createContext(null);

export const WalletProvider = ({ children }) => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const balance = user?.wallet?.balance || 0;

  const addFunds = async (amount) => {
    if (!user?._id || amount <= 0) return;
    setLoading(true);
    try {
      const newBalance = balance + amount;
      await updateUser(user._id, {
        wallet: { balance: newBalance },
      });
    } finally {
      setLoading(false);
    }
  };

  const spendFunds = async (amount) => {
    if (!user?._id || amount <= 0) return false;
    if (balance < amount) return false;
    setLoading(true);
    try {
      const newBalance = balance - amount;
      await updateUser(user._id, {
        wallet: { balance: newBalance },
      });
      return true;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    balance,
    loading,
    addFunds,
    spendFunds,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};

export const useWallet = () => {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return ctx;
};


