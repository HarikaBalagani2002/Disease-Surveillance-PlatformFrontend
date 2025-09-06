import api from './api';

export const articleService = {
  // Get all published articles
  getPublishedArticles: async (page = 0, size = 10) => {
    const response = await api.get(`/articles/published?page=${page}&size=${size}`);
    return response.data;
  },

  // Get article by ID
  getArticleById: async (id) => {
    const response = await api.get(`/articles/${id}`);
    return response.data;
  },
  // Add this method to your articleService object:
  getAllArticles: async (page = 0, size = 50) => {
    const response = await api.get(`/articles/all?page=${page}&size=${size}`);
    return response.data;
  },

  // Search articles
  searchArticles: async (query = '', disease = '', page = 0, size = 10) => {
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (disease) params.append('disease', disease);
    params.append('page', page);
    params.append('size', size);
    
    const response = await api.get(`/articles/search?${params}`);
    return response.data;
  },

  // Create new article
  createArticle: async (articleData) => {
    const response = await api.post('/articles/create', articleData);
    return response.data;
  },

  // Publish article
  publishArticle: async (id) => {
    const response = await api.put(`/articles/${id}/publish`);
    return response.data;
  },

  // Get articles by disease
  getArticlesByDisease: async (disease, page = 0, size = 10) => {
    const response = await api.get(`/articles/disease/${disease}?page=${page}&size=${size}`);
    return response.data;
  }
};
