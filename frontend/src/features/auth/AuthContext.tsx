import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../../services/authService';
import { AuthTokens, LoginCredentials, RegisterCredentials, User } from '../../types/auth';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize Auth State from LocalStorage
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('nexuscrm_access_token');
      if (token) {
        try {
          const profile = await authService.getProfile();
          setUser(profile);
        } catch (error) {
          console.warn('Session expired or invalid, attempting refresh or logout');
          const refreshToken = localStorage.getItem('nexuscrm_refresh_token');
          if (refreshToken) {
            try {
              const tokens = await authService.refreshToken(refreshToken);
              handleAuthSuccess(tokens);
            } catch {
              clearAuthStorage();
            }
          } else {
            clearAuthStorage();
          }
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const handleAuthSuccess = (tokens: AuthTokens) => {
    localStorage.setItem('nexuscrm_access_token', tokens.access_token);
    localStorage.setItem('nexuscrm_refresh_token', tokens.refresh_token);
    setUser(tokens.user);
  };

  const clearAuthStorage = () => {
    localStorage.removeItem('nexuscrm_access_token');
    localStorage.removeItem('nexuscrm_refresh_token');
    setUser(null);
  };

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const tokens = await authService.login(credentials);
      handleAuthSuccess(tokens);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (credentials: RegisterCredentials) => {
    setIsLoading(true);
    try {
      const tokens = await authService.register(credentials);
      handleAuthSuccess(tokens);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('nexuscrm_refresh_token');
    if (refreshToken) {
      try {
        await authService.logout(refreshToken);
      } catch (err) {
        console.error('Logout error:', err);
      }
    }
    clearAuthStorage();
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
