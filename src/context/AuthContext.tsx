"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import {
  authApi,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from "@/lib/api";
import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from "@/types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  loginWithGoogle: (credential: string) => Promise<AuthUser>;
  updateUser: (updatedUser: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const timeoutId = window.setTimeout(() => {
      if (active) {
        setIsLoading(false);
      }
    }, 6000);

    const restoreSession = async () => {
      const existingToken = getStoredToken();
      if (existingToken && active) {
        setToken(existingToken);
      }

      try {
        const response = await authApi.me();
        if (active) {
          setUser(response.user);
        }
      } catch {
        clearStoredToken();
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void restoreSession();

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const response = await authApi.login(payload);
    setStoredToken(response.token);
    setToken(response.token);
    setUser(response.user);
    return response.user;
  }, []);

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthUser> => {
      const response = await authApi.register(payload);
      setStoredToken(response.token);
      setToken(response.token);
      setUser(response.user);
      return response.user;
    },
    []
  );

  const loginWithGoogle = useCallback(
    async (credential: string): Promise<AuthUser> => {
      const response = await authApi.loginWithGoogle(credential);
      setStoredToken(response.token);
      setToken(response.token);
      setUser(response.user);
      return response.user;
    },
    []
  );

  const updateUser = useCallback((updatedUser: AuthUser) => {
    setUser(updatedUser);
  }, []);

  const logout = useCallback(() => {
    void authApi.logout().catch(() => {});
    clearStoredToken();
    setToken(null);
    setUser(null);
    toast.success("Logged out successfully");
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      login,
      register,
      loginWithGoogle,
      updateUser,
      logout,
    }),
    [user, token, isLoading, login, register, loginWithGoogle, updateUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
