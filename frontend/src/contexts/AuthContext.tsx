import { createContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, role: string) => Promise<User>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // On app load, check localStorage for token and user
    const storedToken = localStorage.getItem('foodflow_token');
    const storedUser = localStorage.getItem('foodflow_user');

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch (err) {
        localStorage.removeItem('foodflow_token');
        localStorage.removeItem('foodflow_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const response = await axios.post('http://localhost:5000/api/auth/login', { email, password });

    if (response.data.success) {
      setToken(response.data.token);
      setUser(response.data.user);
      localStorage.setItem('foodflow_token', response.data.token);
      localStorage.setItem('foodflow_user', JSON.stringify(response.data.user));
      return response.data.user;
    } else {
      throw new Error(response.data.message || 'Login failed');
    }
  };

  const register = async (name: string, email: string, password: string, role: string): Promise<User> => {
    const response = await axios.post('http://localhost:5000/api/auth/register', { name, email, password, role });

    if (response.data.success) {
      setToken(response.data.token);
      setUser(response.data.user);
      localStorage.setItem('foodflow_token', response.data.token);
      localStorage.setItem('foodflow_user', JSON.stringify(response.data.user));
      return response.data.user;
    } else {
      throw new Error(response.data.message || 'Registration failed');
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('foodflow_token');
    localStorage.removeItem('foodflow_user');
    window.location.href = '/login';
  };

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider value={{ user, token, loading, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};