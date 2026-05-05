// components/Topbar.js
import React, { useState } from 'react';
import { 
  FiSearch, 
  FiBell, 
  FiUser, 
  FiChevronDown,
  FiSettings,
  FiLogOut
} from 'react-icons/fi';

const Topbar = ({ pageTitle, setIsAuthenticated }) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const styles = {
    topbar: {
      height: '80px',
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #eef2f6',
      padding: '0 32px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    },
    leftSection: {
      display: 'flex',
      flexDirection: 'column',
    },
    pageTitle: {
      fontSize: '24px',
      fontWeight: '600',
      color: '#1e293b',
      marginBottom: '4px',
    },
    breadcrumb: {
      fontSize: '13px',
      color: '#94a3b8',
    },
    searchSection: {
      position: 'relative',
      width: '320px',
    },
    searchIcon: {
      position: 'absolute',
      left: '14px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#94a3b8',
      fontSize: '16px',
    },
    searchInput: {
      width: '100%',
      padding: '12px 16px 12px 44px',
      backgroundColor: '#f8fafc',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '14px',
      outline: 'none',
      transition: 'all 0.2s',
      ':focus': {
        borderColor: '#2563eb',
        backgroundColor: '#ffffff',
      },
    },
    rightSection: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
    },
    iconButton: {
      width: '44px',
      height: '44px',
      backgroundColor: '#f8fafc',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      position: 'relative',
      color: '#64748b',
      transition: 'all 0.2s',
      ':hover': {
        backgroundColor: '#f1f5f9',
      },
    },
    badge: {
      position: 'absolute',
      top: '-4px',
      right: '-4px',
      backgroundColor: '#ef4444',
      color: '#ffffff',
      fontSize: '10px',
      fontWeight: '600',
      padding: '2px 6px',
      borderRadius: '10px',
      minWidth: '18px',
      height: '18px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    profileButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '4px 8px 4px 4px',
      backgroundColor: '#f8fafc',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s',
    },
    profileAvatar: {
      width: '36px',
      height: '36px',
      backgroundColor: '#2563eb',
      borderRadius: '6px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#ffffff',
      fontSize: '14px',
      fontWeight: '600',
    },
    profileInfo: {
      textAlign: 'left',
    },
    profileName: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#1e293b',
    },
    profileRole: {
      fontSize: '11px',
      color: '#94a3b8',
    },
    dropdown: {
      position: 'absolute',
      top: '70px',
      right: '32px',
      width: '280px',
      backgroundColor: '#ffffff',
      border: '1px solid #eef2f6',
      borderRadius: '12px',
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.08)',
      zIndex: 1000,
      overflow: 'hidden',
    },
    dropdownItem: {
      padding: '12px 16px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      cursor: 'pointer',
      transition: 'background 0.2s',
      color: '#1e293b',
      fontSize: '14px',
      border: 'none',
      background: 'none',
      width: '100%',
      textAlign: 'left',
      ':hover': {
        backgroundColor: '#f8fafc',
      },
    },
    dropdownDivider: {
      height: '1px',
      backgroundColor: '#eef2f6',
      margin: '8px 0',
    },
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  return (
    <>
      <div style={styles.topbar}>
        <div style={styles.leftSection}>
          <h1 style={styles.pageTitle}>{pageTitle}</h1>
          <span style={styles.breadcrumb}>Home / {pageTitle}</span>
        </div>

        <div style={styles.searchSection}>
          <FiSearch style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search students, exams, rooms..."
            style={styles.searchInput}
          />
        </div>

        <div style={styles.rightSection}>
          <button 
            style={styles.iconButton}
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <FiBell size={18} />
            <span style={styles.badge}>5</span>
          </button>

          <button 
            style={styles.profileButton}
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            <div style={styles.profileAvatar}>AD</div>
            <div style={styles.profileInfo}>
              <div style={styles.profileName}>Dr. Alex Dean</div>
              <div style={styles.profileRole}>Exam Controller</div>
            </div>
            <FiChevronDown size={14} color="#64748b" />
          </button>
        </div>
      </div>

      {showNotifications && (
        <div style={styles.dropdown}>
          <button style={styles.dropdownItem}>
            <div style={{ fontWeight: '600' }}>New Notifications</div>
          </button>
          <div style={styles.dropdownDivider} />
          <button style={styles.dropdownItem}>
            <span>📋 Exam schedule updated</span>
          </button>
          <button style={styles.dropdownItem}>
            <span>👥 15 new students added</span>
          </button>
          <button style={styles.dropdownItem}>
            <span>✅ Group generation completed</span>
          </button>
        </div>
      )}

      {showProfileMenu && (
        <div style={styles.dropdown}>
          <button style={styles.dropdownItem}>
            <FiUser size={16} /> My Profile
          </button>
          <button style={styles.dropdownItem}>
            <FiSettings size={16} /> Settings
          </button>
          <div style={styles.dropdownDivider} />
          <button style={styles.dropdownItem} onClick={handleLogout}>
            <FiLogOut size={16} /> Logout
          </button>
        </div>
      )}
    </>
  );
};

export default Topbar;