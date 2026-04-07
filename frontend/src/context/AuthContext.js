import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('taskora_token');
    if (token) {
      api.me().then(u => { setUser(u); setLoading(false); }).catch(() => { localStorage.removeItem('taskora_token'); setLoading(false); });
    } else { setLoading(false); }
  }, []);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    localStorage.setItem('taskora_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password, department) => {
    const data = await api.register({ name, email, password, department });
    localStorage.setItem('taskora_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const updateUser = (updated) => setUser(u => ({ ...u, ...updated }));

  const logout = () => { localStorage.removeItem('taskora_token'); setUser(null); };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
