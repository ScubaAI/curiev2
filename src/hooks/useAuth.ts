'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

/**
 * Types for Authentication Hook
 */

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'doctor' | 'patient';
  profileImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role?: 'admin' | 'doctor' | 'patient';
  inviteToken?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface UseAuthOptions {
  onLoginSuccess?: (user: User) => void;
  onLogoutSuccess?: () => void;
  onError?: (error: string) => void;
  autoRefresh?: boolean;
  refreshIntervalMs?: number;
}

export interface UseAuthReturn {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  checkAuth: () => Promise<void>;
  refreshSession: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  clearError: () => void;
}

/**
 * Token storage keys
 */
const ACCESS_TOKEN_KEY = 'curie_access_token';
const REFRESH_TOKEN_KEY = 'curie_refresh_token';
const USER_KEY = 'curie_user';

/**
 * Gets tokens from storage
 */
const getStoredTokens = (): AuthTokens | null => {
  if (typeof window === 'undefined') return null;
  
  const accessToken = sessionStorage.getItem(ACCESS_TOKEN_KEY);
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  
  if (!accessToken || !refreshToken) return null;
  
  return {
    accessToken,
    refreshToken,
    expiresIn: 900, // Default 15 minutes
  };
};

/**
 * Stores tokens in appropriate storage
 */
const storeTokens = (tokens: AuthTokens, rememberMe: boolean = false): void => {
  if (typeof window === 'undefined') return;
  
  // Access token always in session storage (short-lived)
  sessionStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  
  // Refresh token in localStorage if "remember me" is checked
  if (rememberMe) {
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  } else {
    sessionStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }
};

/**
 * Clears all auth tokens from storage
 */
const clearStoredTokens = (): void => {
  if (typeof window === 'undefined') return;
  
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  localStorage.removeItem(USER_KEY);
};

/**
 * Gets stored user data
 */
const getStoredUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  
  const userJson = sessionStorage.getItem(USER_KEY) || localStorage.getItem(USER_KEY);
  if (!userJson) return null;
  
  try {
    return JSON.parse(userJson);
  } catch {
    return null;
  }
};

/**
 * Stores user data
 */
const storeUser = (user: User, rememberMe: boolean = false): void => {
  if (typeof window === 'undefined') return;
  
  const userJson = JSON.stringify(user);
  sessionStorage.setItem(USER_KEY, userJson);
  
  if (rememberMe) {
    localStorage.setItem(USER_KEY, userJson);
  }
};

/**
 * Custom hook for authentication functionality
 * 
 * Provides comprehensive authentication state management including
 * login, logout, registration, session validation, and token refresh.
 * 
 * @param options - Configuration options for the hook
 * @returns UseAuthReturn with state and actions
 */
export function useAuth(options: UseAuthOptions = {}): UseAuthReturn {
  const {
    onLoginSuccess,
    onLogoutSuccess,
    onError,
    autoRefresh = true,
    refreshIntervalMs = 14 * 60 * 1000, // Refresh 1 minute before expiry
  } = options;

  // State management
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Refs for managing async operations
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Computed authentication state
   */
  const isAuthenticated = user !== null;

  /**
   * Clears any pending refresh timeout
   */
  const clearRefreshTimeout = useCallback(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }
  }, []);

  /**
   * Schedules automatic token refresh
   */
  const scheduleTokenRefresh = useCallback(() => {
    if (!autoRefresh) return;
    
    clearRefreshTimeout();
    
    refreshTimeoutRef.current = setTimeout(async () => {
      try {
        await refreshSession();
      } catch (err) {
        console.error('Auto-refresh failed:', err);
        // Force re-authentication on refresh failure
        setUser(null);
        clearStoredTokens();
      }
    }, refreshIntervalMs);
  }, [autoRefresh, refreshIntervalMs, clearRefreshTimeout]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    // Check for existing session on mount
    checkAuth();

    return () => {
      clearRefreshTimeout();
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  /**
   * Handle errors consistently
   */
  const handleError = useCallback((err: unknown, defaultMessage: string): void => {
    const errorMessage = err instanceof Error ? err.message : defaultMessage;
    setError(errorMessage);
    onError?.(errorMessage);
    console.error('Auth error:', err);
  }, [onError]);

  /**
   * Validates the current session
   */
  const checkAuth = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      // Check for stored user first (fast restoration)
      const storedUser = getStoredUser();
      const tokens = getStoredTokens();

      if (!tokens) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      // Validate session with server
      const response = await fetch('/api/auth/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${tokens.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const validatedUser: User = {
          id: data.user.id,
          email: data.user.email,
          name: data.user.name,
          role: data.user.role,
          profileImage: data.user.profileImage,
          createdAt: data.user.createdAt,
          updatedAt: data.user.updatedAt,
        };
        
        setUser(validatedUser);
        storeUser(validatedUser);
        scheduleTokenRefresh();
      } else if (response.status === 401) {
        // Token expired, try refresh
        await refreshSession();
      } else {
        // Other error, clear session
        setUser(null);
        clearStoredTokens();
      }
    } catch (err) {
      // Network error - use stored user if available
      const storedUser = getStoredUser();
      if (storedUser) {
        setUser(storedUser);
      } else {
        handleError(err, 'Failed to validate session');
      }
    } finally {
      setIsLoading(false);
    }
  }, [handleError, scheduleTokenRefresh]);

  /**
   * Refreshes the current session
   */
  const refreshSession = useCallback(async (): Promise<void> => {
    const tokens = getStoredTokens();
    
    if (!tokens?.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refreshToken: tokens.refreshToken,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to refresh session');
      }

      const data = await response.json();
      
      const newTokens: AuthTokens = {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken || tokens.refreshToken,
        expiresIn: data.expiresIn,
      };

      storeTokens(newTokens);
      scheduleTokenRefresh();
    } catch (err) {
      clearStoredTokens();
      setUser(null);
      throw err;
    }
  }, [scheduleTokenRefresh]);

  /**
   * Logs in a user
   */
  const login = useCallback(async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    setError(null);

    // Cancel any pending request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        signal: abortControllerRef.current.signal,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Login failed');
      }

      // Store tokens
      const tokens: AuthTokens = {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresIn: data.expiresIn,
      };
      storeTokens(tokens);

      // Create and store user
      const loggedInUser: User = {
        id: data.user.id,
        email: data.user.email,
        name: data.user.name,
        role: data.user.role,
        profileImage: data.user.profileImage,
        createdAt: data.user.createdAt,
        updatedAt: data.user.updatedAt,
      };
      
      setUser(loggedInUser);
      storeUser(loggedInUser);
      scheduleTokenRefresh();
      
      onLoginSuccess?.(loggedInUser);
    } catch (err) {
      // Ignore abort errors
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      
      handleError(err, 'Login failed. Please check your credentials.');
      throw err;
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [handleError, onLoginSuccess, scheduleTokenRefresh]);

  /**
   * Logs out the current user
   */
  const logout = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const tokens = getStoredTokens();
      
      // Notify server of logout (invalidate session)
      if (tokens?.refreshToken) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            refreshToken: tokens.refreshToken,
          }),
        }).catch(() => {
          // Ignore logout API errors - we'll clear local state anyway
        });
      }
    } finally {
      // Always clear local state
      setUser(null);
      clearStoredTokens();
      clearRefreshTimeout();
      setIsLoading(false);
      onLogoutSuccess?.();
    }
  }, [onLogoutSuccess, clearRefreshTimeout]);

  /**
   * Registers a new user
   */
  const register = useCallback(async (userData: RegisterData): Promise<void> => {
    setIsLoading(true);
    setError(null);

    // Cancel any pending request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
        signal: abortControllerRef.current.signal,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Registration failed');
      }

      // If registration returns tokens, auto-login
      if (data.accessToken && data.user) {
        const tokens: AuthTokens = {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          expiresIn: data.expiresIn,
        };
        storeTokens(tokens);

        const registeredUser: User = {
          id: data.user.id,
          email: data.user.email,
          name: data.user.name,
          role: data.user.role,
          profileImage: data.user.profileImage,
          createdAt: data.user.createdAt,
          updatedAt: data.user.updatedAt,
        };
        
        setUser(registeredUser);
        storeUser(registeredUser);
        scheduleTokenRefresh();
        
        onLoginSuccess?.(registeredUser);
      }
    } catch (err) {
      // Ignore abort errors
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      
      handleError(err, 'Registration failed. Please try again.');
      throw err;
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [handleError, onLoginSuccess, scheduleTokenRefresh]);

  /**
   * Updates user profile data
   */
  const updateUser = useCallback(async (userData: Partial<User>): Promise<void> => {
    const tokens = getStoredTokens();
    
    if (!tokens) {
      throw new Error('Not authenticated');
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${tokens.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to update profile');
      }

      // Update local user state
      const updatedUser: User = {
        ...user!,
        ...userData,
        updatedAt: new Date().toISOString(),
      };
      
      setUser(updatedUser);
      storeUser(updatedUser);
    } catch (err) {
      handleError(err, 'Failed to update profile');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [user, handleError]);

  /**
   * Clears the current error
   */
  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    register,
    checkAuth,
    refreshSession,
    updateUser,
    clearError,
  };
}

export default useAuth;
