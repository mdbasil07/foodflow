import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User } from '../types';

interface AuthState {
  user: User | null;
  users: User[];
  login: (username: string, password: string) => boolean;
  logout: () => void;
  register: (userData: Omit<User, 'id' | 'createdAt'>) => boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    // Load users from localStorage
    const savedUsers = localStorage.getItem('kaiyil-nalam-users');
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    }

    // Check for logged in user
    const savedUser = localStorage.getItem('kaiyil-nalam-current-user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const login = (username: string, password: string): boolean => {
    // Admin login
    if (username === '123' && password === '123') {
      const adminUser: User = {
        id: 'admin',
        username: '123',
        password: '123',
        fullName: 'Administrator',
        language: 'en',
        category: 'admin',
        phoneNumber: '',
        location: '',
        address: '',
        medicalHistory: [],
        previousConditions: [],
        medications: [],
        knownIllnesses: [],
        createdAt: new Date().toISOString()
      };
      setUser(adminUser);
      localStorage.setItem('kaiyil-nalam-current-user', JSON.stringify(adminUser));
      return true;
    }

    // Regular user login
    const foundUser = users.find(u => u.username === username && u.password === password);
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('kaiyil-nalam-current-user', JSON.stringify(foundUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('kaiyil-nalam-current-user');
  };

  const register = (userData: Omit<User, 'id' | 'createdAt'>): boolean => {
    // Check if username already exists
    if (users.some(u => u.username === userData.username)) {
      return false;
    }

    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('kaiyil-nalam-users', JSON.stringify(updatedUsers));

    // Auto login after registration
    setUser(newUser);
    localStorage.setItem('kaiyil-nalam-current-user', JSON.stringify(newUser));
    return true;
  };

  return (
    <AuthContext.Provider value={{
      user,
      users,
      login,
      logout,
      register,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
};