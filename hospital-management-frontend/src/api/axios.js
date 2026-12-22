import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:9199',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const session = localStorage.getItem('hm-auth');

  if (session) {
    try {
      const parsed = JSON.parse(session);
      if (parsed?.user?.docid) {
        config.headers['X-Doctor-Id'] = parsed.user.docid;
      }
    } catch {
      localStorage.removeItem('hm-auth');
    }
  }

  return config;
});

export default api;
