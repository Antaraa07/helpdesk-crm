import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FaHome,
  FaTicketAlt,
  FaUsers,
  FaHistory,
  FaUser,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaPlus
} from 'react-icons/fa';
import './Layout.css';

const Layout = () => {
  const { user, logout, isAdmin, isAgent } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', icon: <FaHome />, label: 'Dashboard', roles: ['admin', 'agent', 'user'] },
    { path: '/tickets', icon: <FaTicketAlt />, label: 'Tickets', roles: ['admin', 'agent', 'user'] },
    { path: '/users', icon: <FaUsers />, label: 'Users', roles: ['admin'] },
    { path: '/activities', icon: <FaHistory />, label: 'Activities', roles: ['admin'] },
    { path: '/profile', icon: <FaUser />, label: 'Profile', roles: ['admin', 'agent', 'user'] }
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2>Helpdesk CRM</h2>
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {filteredNavItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {sidebarOpen && <span className="nav-label">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <FaSignOutAlt />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <header className="header">
          <div className="header-left">
            <button className="mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <FaBars />
            </button>
            <h1>{navItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}</h1>
          </div>

          <div className="header-right">
            {location.pathname === '/tickets' && (
              <button className="btn btn-primary" onClick={() => navigate('/tickets/create')}>
                <FaPlus /> Create Ticket
              </button>
            )}
            <div className="user-info">
              <span className="user-name">{user?.name}</span>
              <span className={`user-role role-${user?.role}`}>{user?.role}</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;