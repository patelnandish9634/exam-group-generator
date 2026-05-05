// components/Sidebar.js
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  FiHome, 
  FiUsers, 
  FiBookOpen, 
  FiCalendar, 
  FiGrid, 
  FiZap, 
  FiMap,
  FiTarget,
  FiBarChart2,
  FiSettings,
  FiLogOut
} from 'react-icons/fi';

const Sidebar = ({ setIsAuthenticated }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const styles = {
    sidebar: {
      width: '280px',
      backgroundColor: '#ffffff',
      borderRight: '1px solid #eef2f6',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      height: '100vh',
      left: 0,
      top: 0,
      boxShadow: '4px 0 12px rgba(0, 0, 0, 0.02)',
    },
    logoContainer: {
      padding: '28px 24px',
      borderBottom: '1px solid #eef2f6',
      cursor: 'pointer',
    },
    logo: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#1e293b',
      letterSpacing: '-0.5px',
    },
    logoSpan: {
      color: '#2563eb',
    },
    version: {
      fontSize: '12px',
      color: '#94a3b8',
      marginTop: '4px',
    },
    navContainer: {
      flex: 1,
      padding: '24px 16px',
      overflowY: 'auto',
    },
    navSection: {
      marginBottom: '24px',
    },
    sectionTitle: {
      fontSize: '11px',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      color: '#94a3b8',
      padding: '0 12px',
      marginBottom: '12px',
    },
    menuItem: (active) => ({
      display: 'flex',
      alignItems: 'center',
      padding: '12px 16px',
      marginBottom: '4px',
      borderRadius: '10px',
      cursor: 'pointer',
      backgroundColor: active ? '#2563eb' : 'transparent',
      color: active ? '#ffffff' : '#64748b',
      transition: 'all 0.2s',
      border: 'none',
      width: '100%',
      textAlign: 'left',
      ':hover': {
        backgroundColor: active ? '#2563eb' : '#f8fafc',
      },
    }),
    icon: {
      fontSize: '18px',
      marginRight: '12px',
    },
    label: {
      flex: 1,
      fontSize: '14px',
      fontWeight: '500',
    },
    badge: {
      backgroundColor: '#f1f5f9',
      color: '#64748b',
      fontSize: '11px',
      fontWeight: '600',
      padding: '4px 8px',
      borderRadius: '30px',
    },
    footer: {
      padding: '24px',
      borderTop: '1px solid #eef2f6',
    },
    userInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      marginBottom: '16px',
    },
    userAvatar: {
      width: '44px',
      height: '44px',
      backgroundColor: '#f1f5f9',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#2563eb',
      fontSize: '18px',
      fontWeight: '600',
    },
    userDetails: {
      flex: 1,
    },
    userName: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#1e293b',
      marginBottom: '2px',
    },
    userRole: {
      fontSize: '12px',
      color: '#94a3b8',
    },
    logoutButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '10px',
      backgroundColor: '#fef2f2',
      color: '#ef4444',
      border: 'none',
      borderRadius: '8px',
      width: '100%',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: '500',
      transition: 'all 0.2s',
      ':hover': {
        backgroundColor: '#fee2e2',
      },
    },
  };

  const menuGroups = [
    {
      title: 'MAIN',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: FiHome, path: '/dashboard', count: null },
        { id: 'students', label: 'Students', icon: FiUsers, path: '/students', count: 234 },
        { id: 'subjects', label: 'Subjects', icon: FiBookOpen, path: '/subjects', count: 48 },
        { id: 'exams', label: 'Exams', icon: FiCalendar, path: '/exams', count: 12 },
      ]
    },
    {
      title: 'EXAM MANAGEMENT',
      items: [
        { id: 'rooms', label: 'Rooms', icon: FiGrid, path: '/rooms', count: 24 },
        { id: 'generator', label: 'Group Generator', icon: FiZap, path: '/generator', count: null },
        { id: 'seating', label: 'Seating', icon: FiMap, path: '/seating', count: null },
        { id: 'allocation', label: 'Allocation', icon: FiTarget, path: '/allocation', count: 5 },
      ]
    },
    {
      title: 'ANALYTICS',
      items: [
        { id: 'reports', label: 'Reports', icon: FiBarChart2, path: '/reports', count: null },
        { id: 'settings', label: 'Settings', icon: FiSettings, path: '/settings', count: null },
      ]
    }
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  const handleLogout = () => {
    // Clear any auth state
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    navigate('/login');
  };

  const handleLogoClick = () => {
    navigate('/dashboard');
  };

  // Get current path to determine active menu
  const getActiveFromPath = (path) => {
    return location.pathname === path;
  };

  return (
    <div style={styles.sidebar}>
      <div style={styles.logoContainer} onClick={handleLogoClick}>
        <div style={styles.logo}>
          Exam<span style={styles.logoSpan}>Group</span>
        </div>
        <div style={styles.version}>Version 2.0.0</div>
      </div>

      <div style={styles.navContainer}>
        {menuGroups.map((group, idx) => (
          <div key={idx} style={styles.navSection}>
            <div style={styles.sectionTitle}>{group.title}</div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = getActiveFromPath(item.path);
              
              return (
                <button
                  key={item.id}
                  style={styles.menuItem(isActive)}
                  onClick={() => handleNavigation(item.path)}
                >
                  <Icon style={styles.icon} />
                  <span style={styles.label}>{item.label}</span>
                  {item.count && (
                    <span style={styles.badge}>{item.count}</span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div style={styles.footer}>
        <div style={styles.userInfo}>
          <div style={styles.userAvatar}>AD</div>
          <div style={styles.userDetails}>
            <div style={styles.userName}>Dr. Alex Dean</div>
            <div style={styles.userRole}>Exam Controller</div>
          </div>
        </div>
        <button style={styles.logoutButton} onClick={handleLogout}>
          <FiLogOut />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;