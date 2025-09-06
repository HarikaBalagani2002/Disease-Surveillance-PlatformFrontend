import React, { useState, useEffect, useCallback } from 'react';
import { articleService } from '../services/articleService';
import { userService } from '../services/userService';
import './AdminDashboard.css';
import { useNavigate } from 'react-router-dom';


const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalArticles: 0,
    publishedArticles: 0,
    draftArticles: 0,
    totalUsers: 0
  });

  const [newArticle, setNewArticle] = useState({
    title: '',
    content: '',
    summary: '',
    diseaseName: '',
    sourceName: '',
    sourceUrl: '',
    authorId: 1
  });

  const diseases = ['diabetes', 'heart disease', 'cancer', 'hypertension', 'obesity', 'asthma'];

  // 1) Define functions BEFORE effects

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  const getDiseaseColor = (disease) => {
    const colors = {
      diabetes: '#e74c3c',
      'heart disease': '#3498db',
      cancer: '#9b59b6',
      hypertension: '#e67e22',
      obesity: '#f39c12',
      asthma: '#1abc9c',
      default: '#34495e'
    };
    return colors[disease?.toLowerCase()] || colors.default;
  };

  // Use useCallback so effect deps are stable
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch ALL articles (including drafts)
      const res = await fetch('http://localhost:8080/api/articles/all');
      const data = await res.json();
      const allArticles = data.content || [];
      setArticles(allArticles);

      // Fetch users
      const usersResponse = await userService.getAllUsers();
      setUsers(usersResponse || []);

      // Stats
      const published = allArticles.filter(a => a.status === 'PUBLISHED').length;
      const drafts = allArticles.filter(a => a.status === 'DRAFT').length;

      setStats({
        totalArticles: allArticles.length,
        publishedArticles: published,
        draftArticles: drafts,
        totalUsers: usersResponse?.length || 0
      });
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      alert('Error loading dashboard data. Check console for details.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCreateArticle = async (e) => {
    e.preventDefault();
    if (!newArticle.title || !newArticle.content || !newArticle.diseaseName) {
      alert('Please fill in all required fields (Title, Content, Disease Name)');
      return;
    }
    try {
      setLoading(true);
      await articleService.createArticle(newArticle);
      setNewArticle({
        title: '',
        content: '',
        summary: '',
        diseaseName: '',
        sourceName: '',
        sourceUrl: '',
        authorId: 1
      });
      await fetchDashboardData();
      alert('Article created successfully!');
      setActiveTab('articles');
    } catch (err) {
      console.error('Error creating article:', err);
      alert('Failed to create article. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePublishArticle = async (articleId) => {
    try {
      await articleService.publishArticle(articleId);
      await fetchDashboardData();
      alert('Article published successfully!');
    } catch (err) {
      console.error('Error publishing article:', err);
      alert('Failed to publish article.');
    }
  };

  // 2) Admin check effect (runs once)
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) return;

    try {
      const userData = JSON.parse(storedUser);
      setUser(userData);

      if (userData.role === 'ADMIN') {
        // Now safe to call fetchDashboardData because it's already defined
        fetchDashboardData();
      }
    } catch {
      // If parsing fails, treat as no user
    }
  }, [fetchDashboardData]);

  // 3) Render gate for admin
  if (!user) {
    return (
      <div className="access-denied">
        <div className="access-denied-content">
          <h1>🔒 Checking access…</h1>
          <p>Please wait.</p>
        </div>
      </div>
    );
  }

  if (user.role !== 'ADMIN') {
    return (
      <div className="access-denied">
        <div className="access-denied-content">
          <h1>🚫 Access Denied</h1>
          <p>This area requires Administrator privileges.</p>
          <p>Current Role: {user.role}</p>
          <button className="btn btn-primary" onClick={() => (window.location.href = '/dashboard')}>
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // 4) Normal admin UI
  return (
    <div className="admin-dashboard">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1> Admin Dashboard</h1>
          <p>Welcome, {user.username}! Manage your Disease Portal content and users</p>
        </div>

        <div className="dashboard-nav">
          <button className={`nav-tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>📊 Overview</button>
          <button className={`nav-tab ${activeTab === 'create' ? 'active' : ''}`} onClick={() => setActiveTab('create')}>✍️ Create Article</button>
          <button className={`nav-tab ${activeTab === 'articles' ? 'active' : ''}`} onClick={() => setActiveTab('articles')}>📝 Manage Articles</button>
          <button className={`nav-tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>👥 Users</button>
        </div>

        <div className="dashboard-content">
          {activeTab === 'overview' && (
            <div className="overview-section">
              <div className="stats-grid">
                <div className="stat-card"><div className="stat-icon">📚</div><div className="stat-info"><h3>{stats.totalArticles}</h3><p>Total Articles</p></div></div>
                <div className="stat-card"><div className="stat-icon">✅</div><div className="stat-info"><h3>{stats.publishedArticles}</h3><p>Published</p></div></div>
                <div className="stat-card"><div className="stat-icon">📝</div><div className="stat-info"><h3>{stats.draftArticles}</h3><p>Drafts</p></div></div>
                <div className="stat-card"><div className="stat-icon">👥</div><div className="stat-info"><h3>{stats.totalUsers}</h3><p>Total Users</p></div></div>
              </div>

              <div className="recent-articles">
                <h2>Recent Articles</h2>
                <div className="articles-preview">
                  {articles.slice(0, 3).map(article => (
                    <div key={article.articleId} className="article-preview-card">
                      <span className="disease-tag-small" style={{ backgroundColor: getDiseaseColor(article.diseaseName) }}>{article.diseaseName}</span>
                      <h4>{article.title}</h4>
                      <p>{article.summary || article.content.substring(0, 100) + '...'}</p>
                      <div className="preview-meta">
                        <span>👁 {article.viewCount} views</span>
                        <span>📅 {formatDate(article.createdAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'create' && (
            <div className="create-section">
              <h2>Create New Article</h2>
              <form onSubmit={handleCreateArticle} className="create-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Title *</label>
                    <input type="text" value={newArticle.title} onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Disease Category *</label>
                    <select value={newArticle.diseaseName} onChange={(e) => setNewArticle({ ...newArticle, diseaseName: e.target.value })} required>
                      <option value="">Select Disease</option>
                      {diseases.map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Summary</label>
                  <textarea rows="3" value={newArticle.summary} onChange={(e) => setNewArticle({ ...newArticle, summary: e.target.value })} />
                </div>

                <div className="form-group">
                  <label>Content *</label>
                  <textarea rows="12" required value={newArticle.content} onChange={(e) => setNewArticle({ ...newArticle, content: e.target.value })} />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Source Name</label>
                    <input type="text" value={newArticle.sourceName} onChange={(e) => setNewArticle({ ...newArticle, sourceName: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Source URL</label>
                    <input type="url" value={newArticle.sourceUrl} onChange={(e) => setNewArticle({ ...newArticle, sourceUrl: e.target.value })} />
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : '📝 Create Article'}</button>
                  <button type="button" className="btn btn-secondary" onClick={() => setNewArticle({ title: '', content: '', summary: '', diseaseName: '', sourceName: '', sourceUrl: '', authorId: 1 })}>🗑️ Clear Form</button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'articles' && (
            <div className="articles-section">
              <div className="section-header">
                <h2>Manage Articles</h2>
                <button className="btn btn-primary" onClick={() => setActiveTab('create')}>➕ New Article</button>
              </div>
              <div className="articles-table">
                {articles.map(article => (
                  <div key={article.articleId} className="article-row">
                    <div className="article-info">
                      <div className="article-title-row">
                        <h4>{article.title}</h4>
                        <div className="article-badges">
                          <span className="disease-badge" style={{ backgroundColor: getDiseaseColor(article.diseaseName) }}>{article.diseaseName}</span>
                          <span className={`status-badge ${article.status.toLowerCase()}`}>{article.status}</span>
                        </div>
                      </div>
                      <div className="article-meta-row">
                        <span>👤 {article.author?.username}</span>
                        <span>👁 {article.viewCount} views</span>
                        <span>📅 {formatDate(article.createdAt)}</span>
                      </div>
                    </div>
                    <div className="article-actions">
                      {article.status === 'DRAFT' && (
                        <button className="action-btn publish" onClick={() => handlePublishArticle(article.articleId)}>🚀 Publish</button>
                      )}
                      <button className="action-btn edit">✏️ Edit</button>
                      <button className="action-btn delete">🗑️ Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="users-section">
              <h2>System Users</h2>
              <div className="users-grid">
                {users.map(u => (
                  <div key={u.userId} className="user-card">
                    <div className="user-avatar">{u.username?.charAt(0).toUpperCase()}</div>
                    <div className="user-info">
                      <h4>{u.username}</h4>
                      <p>{u.email}</p>
                      <span className={`role-badge ${u.role.toLowerCase()}`}>{u.role}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
