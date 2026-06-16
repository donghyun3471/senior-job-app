import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setStoredToken, clearStoredToken } from '../services/api';

export type User = {
  username: string;
  name: string;
  age?: number;
  region?: string;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  isLoggedIn: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore token and user from AsyncStorage on mount
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('auth_token');
        const storedUserJson = await AsyncStorage.getItem('auth_user');
        if (storedToken && storedUserJson) {
          setToken(storedToken);
          const parsedUser = JSON.parse(storedUserJson);
          setUser(parsedUser);
          // Sync with API service headers
          setStoredToken(storedToken, parsedUser);
        }
      } catch (e) {
        console.error('Failed to restore session from AsyncStorage', e);
      } finally {
        setIsLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = async (newToken: string, newUser: User) => {
    try {
      setToken(newToken);
      setUser(newUser);
      setStoredToken(newToken, newUser);
      await AsyncStorage.setItem('auth_token', newToken);
      await AsyncStorage.setItem('auth_user', JSON.stringify(newUser));
    } catch (e) {
      console.error('Failed to save session to AsyncStorage', e);
    }
  };

  const logout = async () => {
    try {
      setToken(null);
      setUser(null);
      clearStoredToken();
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('auth_user');
    } catch (e) {
      console.error('Failed to remove session from AsyncStorage', e);
    }
  };

  const isLoggedIn = token !== null;

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, isLoggedIn }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
