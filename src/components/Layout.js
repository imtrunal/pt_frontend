import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const NAV = [
  { path: '/', label: 'Dashboard', icon: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10' },
  { path: '/tasks', label: "Today's Tasks", icon: 'M9 11l3 3L22 4 M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11' },
  { path: '/analytics', label: 'Analytics', icon: 'M18 20V10 M12 20V4 M6 20v-6' },
  { path: '/badges', label: 'Badges & Tiers', icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">
            <svg viewBox="0 0 24 24" fill="white" width="22" height="22">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <div>
            <h1>Aurora</h1>
            <p>Personal Tracker</p>
          </div>
        </div>
        <nav className="sidebar-nav">
          <span className="nav-section-label">Main Menu</span>
          {NAV.map(n => (
            <NavLink key={n.path} to={n.path} end={n.path==='/'} className={({isActive}) => `nav-item${isActive?' active':''}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                {n.icon.split(' ').map((d,i) => <path key={i} d={d}/>)}
              </svg>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">A</div>
            <div className="user-info">
              <p>{user?.username || 'Admin'}</p>
              <span className="tier-badge">{user?.tier || 'none'}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
            </svg>
          </button>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div>
            <h2 id="page-title">Dashboard</h2>
            <p className="topbar-date">{today}</p>
          </div>
          <div className="topbar-right">
            <span className="streak-pill">🔥 {user?.streak || 0} day streak</span>
            <NavLink to="/tasks">
              <button className="btn btn-primary">+ Add Task</button>
            </NavLink>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
