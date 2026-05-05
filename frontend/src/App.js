// App.js
import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Students from "./components/student";
import Subjects from "./components/subject";
import Exams from "./components/Exam";
import Rooms from "./components/Rooms";
// import Rooms from "./components/Rooms";
// import GroupGenerator from "./components/GroupGenerator";
// import SeatingArrangement from "./components/SeatingArrangement";
// import Allocation from "./components/Allocation";
// import Reports from "./components/Reports";
// import Settings from "./components/Settings";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication status on load
  useEffect(() => {
    const authStatus = localStorage.getItem('isAuthenticated') === 'true';
    setIsAuthenticated(authStatus);
  }, []);

  const getPageTitle = (path) => {
    const titles = {
      '/dashboard': 'Dashboard',
      '/students': 'Student Management',
      '/subjects': 'Subject Management',
      '/exams': 'Exam Management',
      '/rooms': 'Room Management',
      '/generator': 'Group Generator',
      '/seating': 'Seating Arrangement',
      '/allocation': 'Group Allocation',
      '/reports': 'Reports & Analytics',
      '/settings': 'System Settings'
    };
    return titles[path] || 'Dashboard';
  };

  // Layout component for authenticated pages
  const DashboardLayout = ({ children, pageTitle }) => (
    <div style={{ 
      display: 'flex', 
      backgroundColor: '#f5f7fa',
      minHeight: '100vh'
    }}>
      <Sidebar setIsAuthenticated={setIsAuthenticated} />
      <div style={{ 
        flex: 1, 
        marginLeft: '280px',
        minHeight: '100vh'
      }}>
        <Topbar 
          pageTitle={pageTitle} 
          setIsAuthenticated={setIsAuthenticated}
        />
        <main style={{ 
          padding: '32px',
          backgroundColor: '#f5f7fa'
        }}>
          {children}
        </main>
      </div>
    </div>
  );

  // Protected Route wrapper
  const ProtectedRoute = ({ children, pageTitle }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" />;
    }
    return <DashboardLayout pageTitle={pageTitle}>{children}</DashboardLayout>;
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? 
              <Navigate to="/dashboard" /> : 
              <Login setIsAuthenticated={setIsAuthenticated} />
          }
        />
        
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute pageTitle={getPageTitle('/dashboard')}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/students"
          element={
            <ProtectedRoute pageTitle={getPageTitle('/students')}>
              <Students />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/subjects"
          element={
            <ProtectedRoute pageTitle={getPageTitle('/subjects')}>
            <Subjects/>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/exams"
          element={
            <ProtectedRoute pageTitle={getPageTitle('/exams')}>
           <Exams/>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/rooms"
          element={
            <ProtectedRoute pageTitle={getPageTitle('/rooms')}>
             <Rooms/>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/generator"
          element={
            <ProtectedRoute pageTitle={getPageTitle('/generator')}>
             
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/seating"
          element={
            <ProtectedRoute pageTitle={getPageTitle('/seating')}>
            
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/allocation"
          element={
            <ProtectedRoute pageTitle={getPageTitle('/allocation')}>
             
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/reports"
          element={
            <ProtectedRoute pageTitle={getPageTitle('/reports')}>
              
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/settings"
          element={
            <ProtectedRoute pageTitle={getPageTitle('/settings')}>
            
            </ProtectedRoute>
          }
        />
        
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
}

export default App;