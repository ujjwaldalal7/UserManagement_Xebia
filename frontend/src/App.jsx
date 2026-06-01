/**
 * App.jsx
 * 
 * The root React component responsible for client-side routing.
 * Uses react-router-dom to map URLs to specific page components.
 * Implements Route Guards (Protected Routes) to prevent unauthorized access.
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/user/Home';
import Register from './pages/user/Register';
import UserLogin from './pages/user/UserLogin';
import UserDashboard from './pages/user/UserDashboard';

import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import { useState, useEffect } from 'react';

/**
 * AdminProtectedRoute Component
 * Wrapper component that checks for an 'adminToken' in localStorage.
 * If the token is missing, redirects the user to the Admin Login page.
 * Prevents non-admins from manually navigating to /admin/dashboard.
 */
const AdminProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('adminToken');
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
};

/**
 * UserProtectedRoute Component
 * Wrapper component that checks for a 'userToken' in localStorage.
 * If the token is missing, redirects the user to the User Login page.
 * Prevents unverified guests from accessing the User Dashboard.
 */
const UserProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('userToken');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* --- Public Domain Routes --- */}
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<UserLogin />} />
        
        {/* --- Protected User Routes --- */}
        <Route 
          path="/dashboard" 
          element={
            <UserProtectedRoute>
              <UserDashboard />
            </UserProtectedRoute>
          } 
        />

        {/* --- Admin Domain Routes --- */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route 
          path="/admin/dashboard" 
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          } 
        />
        
        {/* Fallback route: redirects any unknown URLs back to the home page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
