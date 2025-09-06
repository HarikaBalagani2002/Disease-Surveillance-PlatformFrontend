import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ArticleCard.css';

const ArticleCard = ({ article }) => {
  const navigate = useNavigate();

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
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

  const handleTitleClick = () => {
    navigate(`/article/${article.articleId}`);
  };

  return (
    <div className="article-card">
      <div className="article-header">
        <span 
          className="disease-tag" 
          style={{ backgroundColor: getDiseaseColor(article.diseaseName) }}
        >
          {article.diseaseName}
        </span>
        <span className="view-count">👁 {article.viewCount} views</span>
      </div>
      
      <h3 
        className="article-title clickable-title" 
        onClick={handleTitleClick}
      >
        {article.title}
      </h3>
      
      <p className="article-summary">
        {article.summary || article.content.substring(0, 150) + '...'}
      </p>
      
      <div className="article-footer">
        <div className="article-meta">
          <span className="author">By {article.author?.username}</span>
          <span className="date">{formatDate(article.createdAt)}</span>
        </div>
        <div className="article-source">
          {article.sourceName && (
            <span className="source">📰 {article.sourceName}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ArticleCard;
