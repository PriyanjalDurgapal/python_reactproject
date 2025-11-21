'use client';

import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { ApiUser, Profile, api } from "@/lib/api";

type AuthContextType = {
  user: ApiUser | null;
  token: string | null;
  profile: Profile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    email: string;
    password: string;
    full_name: string;
    bio?: string;
  }) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
};

const STORAGE_KEY = "task-tracker-auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<ApiUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [working, setWorking] = useState(false);

  const persist = useCallback(
    (nextToken: string | null, nextUser: ApiUser | null) => {
      if (typeof window === "undefined") return;
      if (!nextToken) {
        localStorage.removeItem(STORAGE_KEY);
        return;
      }
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ token: nextToken, user: nextUser }),
      );
    },
    [],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setToken(parsed.token ?? null);
        setUser(parsed.user ?? null);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
    setBootstrapping(false);
  }, []);

  const loadProfile = useCallback(async () => {
    if (!token) {
      setProfile(null);
      return;
    }
    try {
      const nextProfile = await api.getProfile(token);
      setProfile(nextProfile);
      setUser(nextProfile.user);
      persist(token, nextProfile.user);
    } catch (error) {
      console.error("Failed to load profile", error);
      setProfile(null);
      setToken(null);
      persist(null, null);
    }
  }, [token, persist]);

  useEffect(() => {
    if (!token) return;
    setWorking(true);
    loadProfile().finally(() => setWorking(false));
  }, [loadProfile, token]);

  const login = useCallback(
    async (email: string, password: string) => {
      setWorking(true);
      try {
        const result = await api.login(email, password);
        setToken(result.access_token);
        setUser(result.user);
        persist(result.access_token, result.user);
      } finally {
        setWorking(false);
      }
    },
    [persist],
  );

  const register = useCallback(
    async (payload: {
      email: string;
      password: string;
      full_name: string;
      bio?: string;
    }) => {
      setWorking(true);
      try {
        await api.register(payload);
        await login(payload.email, payload.password);
      } finally {
        setWorking(false);
      }
    },
    [login],
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setProfile(null);
    persist(null, null);
  }, [persist]);

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    setWorking(true);
    try {
      await loadProfile();
    } finally {
      setWorking(false);
    }
  }, [loadProfile, token]);

  const loading = bootstrapping || working;

  const value = useMemo(
    () => ({
      token,
      user,
      profile,
      loading,
      login,
      register,
      logout,
      refreshProfile,
    }),
    [
      loading,
      login,
      logout,
      profile,
      refreshProfile,
      register,
      token,
      user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
