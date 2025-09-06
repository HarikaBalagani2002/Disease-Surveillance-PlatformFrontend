import React, { useEffect, useState } from 'react';
import { articleService } from '../services/articleService';
import './HomePage.css';

const HomePage = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDisease, setSelectedDisease] = useState('');

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await articleService.getPublishedArticles(0, 20);
      setArticles(res?.content || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await articleService.searchArticles(searchTerm, selectedDisease, 0, 20);
      setArticles(res?.content || []);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' });

  return (
    <div className="homepage">
      <section className="hero">
        <div className="container">
          <h1 className="hero-title">Evidence‑based disease insights and real‑time monitoring</h1>
          <p className="hero-dek">Explore medically reviewed articles and live surveillance updates from trusted sources.</p>

          <form className="search" onSubmit={handleSearch}>
            <input
              className="search-input"
              placeholder="Search articles, diseases, topics…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="search-select"
              value={selectedDisease}
              onChange={(e) => setSelectedDisease(e.target.value)}
            >
              <option value="">All categories</option>
              <option value="diabetes">Diabetes</option>
              <option value="heart disease">Heart disease</option>
              <option value="cancer">Cancer</option>
              <option value="hypertension">Hypertension</option>
              <option value="obesity">Obesity</option>
              <option value="asthma">Asthma</option>
            </select>
            <button className="btn-primary" type="submit">Search</button>
          </form>
        </div>
      </section>

      <main className="container main">
        <header className="section-head">
          <h2 className="section-title">Latest articles</h2>
          <div className="section-meta">
            <span>{articles.length} articles</span>
            <span className="dot">•</span>
            <span>Updated regularly</span>
          </div>
        </header>

        {loading ? (
          <div className="loading">
            <div className="spinner" />
            <p>Loading content…</p>
          </div>
        ) : (
          <div className="article-list">
            {articles.map((a) => (
              <a key={a.articleId} className="article-item" href={`/article/${a.articleId}`}>
                <div className="ai-main">
                  <div className="tag">{a.diseaseName}</div>
                  <h3 className="ai-title">{a.title}</h3>
                  <p className="ai-dek">{a.summary || (a.content || '').slice(0, 140) + '…'}</p>
                  <div className="ai-meta">
                    <span>{a.sourceName || 'Source'}</span>
                    <span className="dot">•</span>
                    <span>{formatDate(a.createdAt)}</span>
                    <span className="dot">•</span>
                    <span>{a.viewCount || 0} views</span>
                  </div>
                </div>
                <div
                  className="ai-thumb"
                  aria-hidden="true"
                  style={{
                    background: 'linear-gradient(135deg, rgba(15,157,145,0.12), rgba(111,90,165,0.10))',
                    border: '1px solid var(--sand-200)'
                  }}
                />
              </a>
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="container footer-row">
          <div className="f-brand">Disease Surveillance Portal</div>
          <div className="f-links">
            <span>About</span><span className="dot">•</span>
            <span>Sources</span><span className="dot">•</span>
            <span>Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
