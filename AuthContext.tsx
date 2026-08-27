import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authApi } from '../services/api';
import { useToast } from './ToastContext';

interface AuthContextType {
  user: User | null;
  token: string | null;
  role: 'citizen' | 'admin' | 'officer' | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: { name: string; email: string; password: string; role?: string; phone?: string; department?: string }) => Promise<boolean>;
  logout: () => void;
  demoLoginAs: (role: 'citizen' | 'admin' | 'officer') => Promise<void>;
  updateUserProfile: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('civicfix_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const toast = useToast();

  // Load user session on mount
  useEffect(() => {
    async function loadUser() {
      const savedToken = localStorage.getItem('civicfix_token');
      if (savedToken) {
        try {
          const res = await authApi.getMe();
          setUser(res.data.user);
        } catch (err) {
          console.warn('Session expired or invalid token');
          localStorage.removeItem('civicfix_token');
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    }
    loadUser();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const res = await authApi.login({ email, password });
      const { token: jwtToken, user: userData } = res.data;

      localStorage.setItem('civicfix_token', jwtToken);
      setToken(jwtToken);
      setUser(userData);
      toast.success(`Welcome back, ${userData.name}!`);
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid email or password.';
      toast.error(msg);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      const res = await authApi.register(data);
      const { token: jwtToken, user: userData } = res.data;

      localStorage.setItem('civicfix_token', jwtToken);
      setToken(jwtToken);
      setUser(userData);
      toast.success('Registration successful! Welcome to CivicFix AI.');
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Registration failed.';
      toast.error(msg);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('civicfix_token');
    setToken(null);
    setUser(null);
    toast.info('You have been logged out.');
  };

  const demoLoginAs = async (demoRole: 'citizen' | 'admin' | 'officer') => {
    let email = 'citizen@civicfix.org';
    if (demoRole === 'admin') email = 'admin@civicfix.org';
    if (demoRole === 'officer') email = 'officer@civicfix.org';

    await login(email, 'password123');
  };

  const updateUserProfile = async (data: Partial<User>) => {
    try {
      const res = await authApi.updateProfile(data);
      setUser(res.data.user);
      toast.success('Profile updated successfully.');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    }
  };

  const value: AuthContextType = {
    user,
    token,
    role: user?.role || null,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    demoLoginAs,
    updateUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
