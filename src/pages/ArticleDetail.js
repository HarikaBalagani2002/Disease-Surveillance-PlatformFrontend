import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { articleService } from '../services/articleService';
import './ArticleDetail.css';

const ArticleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchArticle();
  }, [id]);

  const fetchArticle = async () => {
    try {
      setLoading(true);
      const response = await articleService.getArticleById(id);
      setArticle(response);
    } catch (error) {
      console.error('Error fetching article:', error);
      setError('Failed to load article');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDiseaseColor = (disease) => {
    const colors = {
      diabetes: '#e74c3c',
      'heart disease': '#3498db',
      cancer: '#9b59b6',
      hypertension: '#e67e22',
      default: '#34495e'
    };
    return colors[disease?.toLowerCase()] || colors.default;
  };

  if (loading) {
    return (
      <div className="article-detail-loading">
        <div className="loading-spinner"></div>
        <p>Loading article...</p>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="article-detail-error">
        <div className="error-content">
          <h2>😞 Article Not Found</h2>
          <p>{error || 'The article you are looking for does not exist.'}</p>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/')}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="article-detail">
      <div className="article-container">
        {/* Article Header */}
        <div className="article-header">
          <button 
            className="back-button"
            onClick={() => navigate('/')}
          >
            ← Back to Articles
          </button>
          
          <div className="article-meta-top">
            <span 
              className="disease-badge"
              style={{ backgroundColor: getDiseaseColor(article.diseaseName) }}
            >
              {article.diseaseName}
            </span>
            <span className="view-count">
              👁 {article.viewCount} views
            </span>
            <span className="status-badge status-published">
              ✅ Published
            </span>
          </div>
        </div>

        {/* Article Title */}
        <div className="article-title-section">
          <h1 className="article-title">{article.title}</h1>
          
          {article.summary && (
            <div className="article-summary">
              <p>{article.summary}</p>
            </div>
          )}
        </div>

        {/* Article Meta Info */}
        <div className="article-info">
          <div className="author-info">
            <div className="author-avatar">
              {article.author?.username?.charAt(0).toUpperCase()}
            </div>
            <div className="author-details">
              <h4>By {article.author?.username}</h4>
              <p>{article.author?.email}</p>
            </div>
          </div>
          
          <div className="article-dates">
            <div className="date-item">
              <strong>Published:</strong> {formatDate(article.publicationDate || article.createdAt)}
            </div>
            {article.updatedAt !== article.createdAt && (
              <div className="date-item">
                <strong>Updated:</strong> {formatDate(article.updatedAt)}
              </div>
            )}
          </div>
          
          {article.sourceName && (
            <div className="source-info">
              <strong>Source:</strong> 
              {article.sourceUrl ? (
                <a 
                  href={article.sourceUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="source-link"
                >
                  📰 {article.sourceName}
                </a>
              ) : (
                <span>📰 {article.sourceName}</span>
              )}
            </div>
          )}
        </div>

        {/* Article Content */}
        <div className="article-content">
          <div className="content-body">
            {article.content.split('\n').map((paragraph, index) => (
              <p key={index} className="content-paragraph">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* Article Footer */}
        <div className="article-footer">
          <div className="article-actions">
            <button className="action-btn">
              📚 Save Article
            </button>
            <button className="action-btn">
              🔗 Share Article
            </button>
            <button className="action-btn">
              💬 Leave Comment
            </button>
          </div>
          
          <div className="back-to-top">
            <button 
              className="btn btn-outline"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              ↑ Back to Top
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleDetail;
