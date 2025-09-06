import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../../services/userService';
import './AuthPages.css';

const LoginPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        const response = await userService.login({
          username: formData.username,
          password: formData.password
        });

        const userPayload = {
          ...response.user,
          role: String(response.user?.role || '').toUpperCase()
        };

        localStorage.setItem('user', JSON.stringify(userPayload));
        localStorage.setItem('token', response.token);
        localStorage.setItem('accessLevel', response.accessLevel || 'standard');

        onLogin?.(userPayload);
        navigate('/dashboard');
      } else {
        await userService.register({
          username: formData.username,
          email: formData.email,
          password: formData.password
        });
        alert('Registration successful! Please login.');
        setIsLogin(true);
        setFormData({ username: '', email: '', password: '' });
      }
    } catch (err) {
      setError(isLogin ? 'Invalid username or password' : 'Registration failed. Try a different username/email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page legacy">
      {/* Keep your hero (blue by default) */}
      <div className="legacy-hero">
        <div className="legacy-hero-inner">
          <h1>Real-time global disease monitoring & outbreak tracking</h1>
        </div>
      </div>

      {/* Centered card — right panel removed */}
      <div className="legacy-auth-center">
        <div className="legacy-auth-card">
          <div className="legacy-tabs">
            <button
              className={`legacy-tab ${isLogin ? 'active' : ''}`}
              onClick={() => { setIsLogin(true); setError(''); }}
              type="button"
            >
              Login
            </button>
            <button
              className={`legacy-tab ${!isLogin ? 'active' : ''}`}
              onClick={() => { setIsLogin(false); setError(''); }}
              type="button"
            >
              Register
            </button>
          </div>

          {error && <div className="legacy-error">⚠️ {error}</div>}

          <form className="legacy-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
                placeholder="Enter your username"
              />
            </div>

            {!isLogin && (
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  placeholder="Enter your email"
                />
              </div>
            )}

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
                placeholder="Enter your password"
              />
            </div>

            <button type="submit" className="legacy-submit" disabled={loading}>
              {loading ? 'Processing…' : (isLogin ? 'Access Dashboard' : 'Create Account')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
