import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useWallet } from '../contexts/WalletContext';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { items } = useCart();
  const { balance } = useWallet();
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  // In a real app, you would check auth state here
  const isAdmin = false; // Toggle this to true to see Admin link for testing

  const userName = user?.name?.first || user?.username || 'User';
  const userInitial = userName.charAt(0).toUpperCase();

  const handleLogout = () => {
    logout();
    navigate('/');
    setShowUserMenu(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo" onClick={() => navigate('/')}>
        <h2>Yaatra Saathi 🌍</h2>
      </div>
      
      <ul className="navbar-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/categories">Categories</Link></li>
        <li><Link to="/hotels">Hotels/Food</Link></li>
        <li><Link to="/travel">Travel</Link></li>
        {isAuthenticated && <li><Link to="/planner">Talk with AI</Link></li>}
        {isAuthenticated && <li><Link to="/dashboard">Dashboard</Link></li>}
        {/* Profile Management: Save trips, history  */}
        {isAuthenticated && <li><Link to="/profile">My Profile</Link></li>}
        <li><Link to="/settings">Settings</Link></li>
        <li><Link to="/faqs">FAQs</Link></li>
        <li><Link to="/maps">Maps</Link></li>
        <li><Link to="/contact">Contact</Link></li>
        
        {/* Conditional rendering for Admin Interface [cite: 16] */}
        {isAdmin && (
           <li><Link to="/admin" className="admin-link">Admin Dashboard</Link></li>
        )}
      </ul>

      <div className="navbar-auth">
        {isAuthenticated && (
          <button
            className="wallet-icon-btn"
            onClick={() => navigate('/wallet')}
            aria-label="Open wallet"
          >
            <span role="img" aria-hidden="true">💳</span>
            <span className="wallet-balance-text">₹{balance.toLocaleString()}</span>
          </button>
        )}
        <button
          className="cart-icon-btn"
          onClick={() => navigate('/cart')}
          aria-label="Open cart"
        >
          <span role="img" aria-hidden="true">🛒</span>
          {items.length > 0 && (
            <span className="cart-badge">{items.length}</span>
          )}
        </button>
        {isAuthenticated ? (
          <div className="user-menu-container">
            <div 
              className="user-avatar" 
              onClick={() => setShowUserMenu(!showUserMenu)}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: '#10b981',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '18px'
              }}
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={userName} style={{ width: '100%', height: '100%', borderRadius: '50%' }} />
              ) : (
                userInitial
              )}
            </div>
            {showUserMenu && (
              <div className="user-dropdown-menu" style={{
                position: 'absolute',
                top: '100%',
                right: '0',
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                padding: '10px',
                minWidth: '200px',
                zIndex: 1000,
                marginTop: '10px'
              }}>
                <div style={{ padding: '10px', borderBottom: '1px solid #e2e8f0' }}>
                  <p style={{ fontWeight: 'bold', margin: 0 }}>{userName}</p>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '5px 0 0 0' }}>{user?.email}</p>
                </div>
                <Link to="/profile" onClick={() => setShowUserMenu(false)}>
                  <div style={{ padding: '10px', cursor: 'pointer', ':hover': { backgroundColor: '#f1f5f9' } }}>
                    My Profile
                  </div>
                </Link>
                <Link to="/settings" onClick={() => setShowUserMenu(false)}>
                  <div style={{ padding: '10px', cursor: 'pointer' }}>
                    Settings
                  </div>
                </Link>
                <div 
                  onClick={handleLogout}
                  style={{ 
                    padding: '10px', 
                    cursor: 'pointer', 
                    borderTop: '1px solid #e2e8f0',
                    color: '#ef4444'
                  }}
                >
                  Logout
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login"><button className="login-btn">Login</button></Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;