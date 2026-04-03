import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('cms_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(() => {
    const token = localStorage.getItem('cms_token');
    const savedUser = localStorage.getItem('cms_user');
    return Boolean(token && savedUser);
  });

  const logout = () => {
    localStorage.removeItem('cms_token');
    localStorage.removeItem('cms_user');
    setUser(null);
    setProfile(null);
  };

  useEffect(() => {
    const token = localStorage.getItem('cms_token');
    const savedUser = localStorage.getItem('cms_user');
    if (!token || !savedUser) {
      return;
    }

    api.get('/auth/me').then((res) => {
      setUser(res.data.user);
      setProfile(res.data.profile);
    }).catch(() => {
      logout();
    }).finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: u, profile: p } = res.data;
    localStorage.setItem('cms_token', token);
    localStorage.setItem('cms_user', JSON.stringify(u));
    setUser(u);
    setProfile(p);
    return u;
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
