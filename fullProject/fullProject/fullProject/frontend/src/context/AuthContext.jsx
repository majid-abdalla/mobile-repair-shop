import { createContext, useContext, useState, useEffect } from 'react';
import * as authApi from '../api/authApi';
import { getProfile } from '../api/userApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  const hydrateUser = async (baseUser) => {
    try {
      const res = await getProfile();
      const profile = res.data;
      const userData = {
        ...baseUser,
        id: profile.id,
        firstName: profile.firstName || baseUser.firstName,
        lastName: profile.lastName,
        role: profile.role || baseUser.role,
        email: profile.email || baseUser.email,
      };
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch {
      setUser(baseUser);
      localStorage.setItem('user', JSON.stringify(baseUser));
      return baseUser;
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    const stored = localStorage.getItem('user');
    const baseUser = stored ? JSON.parse(stored) : null;
    if (baseUser) {
      hydrateUser(baseUser).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    const userData = {
      firstName: data.firstName,
      role: data.role,
      email: credentials.email,
    };
    localStorage.setItem('token', data.accessToken);
    await hydrateUser(userData);
    return data;
  };

  const register = async (formData) => {
    const data = await authApi.register(formData);
    const userData = {
      firstName: data.firstName,
      role: data.role,
      email: formData.email,
    };
    localStorage.setItem('token', data.accessToken);
    await hydrateUser(userData);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const isAdmin = user?.role === 'ADMIN';
  const isTechnician = user?.role === 'TECHNICIAN';

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, loading, isAdmin, isTechnician, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
