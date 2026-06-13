import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';

const DashboardLayout = () => {
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div style={{ marginLeft: '260px', width: '100%', padding: '0', background: '#f4f7f6', minHeight: '100vh' }}>
        {/* Outlet renders the specific page content selected */}
        <Outlet />
      </div>
    </div>
  );
};

export default DashboardLayout;