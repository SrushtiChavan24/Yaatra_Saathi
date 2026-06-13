import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
// import './Sidebar.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  const userName = user?.name?.first || user?.username || 'User';
  const userInitial = userName.charAt(0).toUpperCase();

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Yaatra Saathi</h2>
        {user && (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '10px', 
            marginTop: '10px',
            padding: '10px',
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: '8px'
          }}>
            {user?.avatarUrl ? (
              <img 
                src={user.avatarUrl} 
                alt={userName} 
                style={{ width: '40px', height: '40px', borderRadius: '50%' }} 
              />
            ) : (
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: '#10b981',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold'
              }}>
                {userInitial}
              </div>
            )}
            <div>
              <p style={{ margin: 0, fontWeight: 'bold', fontSize: '14px' }}>{userName}</p>
              {user?.ecoTokens?.balance > 0 && (
                <p style={{ margin: 0, fontSize: '12px', color: '#10b981' }}>
                  🌿 {user.ecoTokens.balance} Tokens
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <ul className="sidebar-menu">

        <li>
          <NavLink 
            to="/dashboard"
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="icon">🏠</span>
            <span className="label">Home</span>
          </NavLink>
        </li>

        <li>
          <NavLink 
            to="/dashboard/ai-chat"
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="icon">🤖</span>
            <span className="label">Talk with AI</span>
          </NavLink>
        </li>

        <li>
          <NavLink 
            to="/dashboard/flights"
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="icon">✈️</span>
            <span className="label">Book Flights</span>
          </NavLink>
        </li>

        <li>
          <NavLink 
            to="/dashboard/location"
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="icon">📍</span>
            <span className="label">Location</span>
          </NavLink>
        </li>

        <li>
          <NavLink 
            to="/dashboard/local-travel"
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="icon">🛺</span>
            <span className="label">Local Travelling</span>
          </NavLink>
        </li>

        <li>
          <NavLink 
            to="/dashboard/map"
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="icon">🗺️</span>
            <span className="label">Map</span>
          </NavLink>
        </li>

        <li>
          <NavLink 
            to="/dashboard/restaurants"
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="icon">🍽️</span>
            <span className="label">Restaurants & Booking</span>
          </NavLink>
        </li>

        <li>
          <NavLink 
            to="/dashboard/guides"
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="icon">🧑‍🏫</span>
            <span className="label">Guides</span>
          </NavLink>
        </li>

        <li>
          <NavLink 
            to="/dashboard/ecotokens"
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="icon">🌱</span>
            <span className="label">EcoTokens</span>
          </NavLink>
        </li>

        <li>
          <NavLink 
            to="/dashboard/support"
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="icon">📞</span>
            <span className="label">Support</span>
          </NavLink>
        </li>

        <li>
          <NavLink 
            to="/dashboard/settings"
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="icon">⚙️</span>
            <span className="label">Settings</span>
          </NavLink>
        </li>

        <li>
          <NavLink 
            to="/dashboard/profile"
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="icon">👤</span>
            <span className="label">My Profile</span>
          </NavLink>
        </li>

      </ul>

      <div className="sidebar-footer">
        <button onClick={handleSignOut} className="sign-out-btn">
          <span className="icon">🚪</span> Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
