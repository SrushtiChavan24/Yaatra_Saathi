import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AdminDataManagement from './AdminDataManagement.jsx';
import AdminEcoTokens from './AdminEcoTokens.jsx';
import './AdminDashboard.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    totalPayments: 0,
    totalRevenue: 0,
    pendingEcoTokens: 0,
    blockedUsers: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.isAdmin) {
      fetchDashboardStats();
    }
  }, [user]);

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/stats`, {
        headers: {
          'user-id': user?._id
        }
      });
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user || !user.isAdmin) {
    return (
      <div className="admin-dashboard">
        <div className="empty-state">
          <div className="empty-state-icon">🔒</div>
          <h3>Access Denied</h3>
          <p>You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Control Center</h1>
        <p>Manage your website, users, bookings, and content</p>
      </div>

      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="admin-stats-grid">
            <div className="stat-card primary">
              <p className="stat-label">Total Users</p>
              <p className="stat-value">{stats.totalUsers}</p>
            </div>
            <div className="stat-card success">
              <p className="stat-label">Total Bookings</p>
              <p className="stat-value">{stats.totalBookings}</p>
            </div>
            <div className="stat-card warning">
              <p className="stat-label">Pending EcoTokens</p>
              <p className="stat-value">{stats.pendingEcoTokens}</p>
            </div>
            <div className="stat-card danger">
              <p className="stat-label">Blocked Users</p>
              <p className="stat-value">{stats.blockedUsers}</p>
            </div>
            <div className="stat-card primary">
              <p className="stat-label">Total Revenue</p>
              <p className="stat-value">₹{stats.totalRevenue.toLocaleString()}</p>
            </div>
            <div className="stat-card success">
              <p className="stat-label">Total Payments</p>
              <p className="stat-value">{stats.totalPayments}</p>
            </div>
          </div>

          {/* Admin Navigation Tabs */}
          <div className="admin-nav-tabs">
            <button
              className={`admin-nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              className={`admin-nav-tab ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              Users
            </button>
            <button
              className={`admin-nav-tab ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => setActiveTab('bookings')}
            >
              Bookings
            </button>
            <button
              className={`admin-nav-tab ${activeTab === 'content' ? 'active' : ''}`}
              onClick={() => setActiveTab('content')}
            >
              Content Management
            </button>
            <button
              className={`admin-nav-tab ${activeTab === 'ecotokens' ? 'active' : ''}`}
              onClick={() => setActiveTab('ecotokens')}
            >
              EcoTokens
            </button>
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="admin-grid">
              <div className="dashboard-card">
                <h3>👥 User Management</h3>
                <p>View, block, or manage users. Create new users and admins.</p>
                <Link to="/admin/users">Manage Users</Link>
              </div>

              <div className="dashboard-card">
                <h3>📦 Booking Management</h3>
                <p>View all bookings, update status, and manage reservations.</p>
                <button onClick={() => setActiveTab('bookings')}>View Bookings</button>
              </div>

              <div className="dashboard-card">
                <h3>🌱 EcoToken Management</h3>
                <p>Review and approve EcoToken submissions from users.</p>
                <button onClick={() => setActiveTab('ecotokens')}>Review EcoTokens</button>
              </div>

              <div className="dashboard-card">
                <h3>✈️ Flights Management</h3>
                <p>Add, edit, or remove flight routes and schedules.</p>
                <button onClick={() => setActiveTab('content')}>Manage Flights</button>
              </div>

              <div className="dashboard-card">
                <h3>🏨 Hotels Management</h3>
                <p>Manage hotel listings, prices, and availability.</p>
                <button onClick={() => setActiveTab('content')}>Manage Hotels</button>
              </div>

              <div className="dashboard-card">
                <h3>🚂 Trains Management</h3>
                <p>Add or update train schedules and routes.</p>
                <button onClick={() => setActiveTab('content')}>Manage Trains</button>
              </div>

              <div className="dashboard-card">
                <h3>🚌 Buses Management</h3>
                <p>Manage bus routes, operators, and schedules.</p>
                <button onClick={() => setActiveTab('content')}>Manage Buses</button>
              </div>

              <div className="dashboard-card">
                <h3>🗺️ Destinations Management</h3>
                <p>Create and manage travel packages and destinations.</p>
                <button onClick={() => setActiveTab('content')}>Manage Destinations</button>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div>
              <Link to="/admin/users" className="action-btn primary">
                Go to User Management →
              </Link>
            </div>
          )}

          {/* Bookings Tab */}
          {activeTab === 'bookings' && (
            <div>
              <p>Bookings management will be shown here. Navigate to full page for detailed view.</p>
            </div>
          )}

          {/* Content Management Tab */}
          {activeTab === 'content' && (
            <AdminDataManagement />
          )}

          {/* EcoTokens Tab */}
          {activeTab === 'ecotokens' && (
            <AdminEcoTokens />
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
