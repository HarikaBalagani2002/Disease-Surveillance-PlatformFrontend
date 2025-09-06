import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/common/Header';
import HomePage from './pages/HomePage';
import ArticleDetail from './pages/ArticleDetail';
import AdminDashboard from './pages/AdminDashboard';
import LoginPage from './components/auth/LoginPage';
import { userService } from './services/userService';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      const storedUser = localStorage.getItem('user');
      const storedToken = localStorage.getItem('token');
      
      if (storedUser && storedToken) {
        try {
          // Validate token with backend
          const validation = await userService.validateToken(storedToken);
          if (validation.valid) {
            setUser(JSON.parse(storedUser));
          } else {
            // Token invalid, clear storage
            userService.logout();
          }
        } catch (error) {
          console.error('Token validation failed:', error);
          userService.logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    userService.logout();
    setUser(null);
  };

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Initializing Disease Portal...</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        {/* Show header only if user is logged in */}
        {user && <Header user={user} onLogout={handleLogout} />}
        
        <Routes>
          {/* Public route - Login page */}
          <Route 
            path="/login" 
            element={
              user ? <Navigate to="/dashboard" /> : <LoginPage onLogin={handleLogin} />
            } 
          />
          
          {/* Protected routes - require authentication */}
          {user ? (
            <>
              <Route path="/dashboard" element={<HomePage />} />
              <Route path="/article/:id" element={<ArticleDetail />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/" element={<Navigate to="/dashboard" />} />
            </>
          ) : (
            <Route path="*" element={<Navigate to="/login" />} />
          )}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
