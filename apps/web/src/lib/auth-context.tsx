"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import type {
  ApiResponse,
  ApiSuccess,
  AuthLoginDto,
  AuthMeDto,
  AuthRefreshDto,
  UserDto,
} from "@chowk/shared";
import { ApiClientError } from "./api-client";

interface AuthContextValue {
  user: UserDto | null;
  effectivePermissions: string[];
  isLoading: boolean;
  isAuthenticated: boolean;
  hasPermission: (permission: string) => boolean;
  login: (identifier: string, password: string) => Promise<AuthLoginDto>;
  logout: () => Promise<void>;
  authedFetch: <T>(path: string, init?: RequestInit) => Promise<ApiSuccess<T>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getApiBase(): string {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) throw new Error("NEXT_PUBLIC_API_URL is not configured");
  return base.replace(/\/$/, "");
}

async function parseApiResponse<T>(response: Response): Promise<ApiSuccess<T>> {
  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ApiClientError(
      "COMMON_INTERNAL_ERROR",
      response.status,
      [],
      response.headers.get("x-request-id") ?? undefined,
    );
  }
  if (!response.ok || !payload.success) {
    if (!payload.success) {
      throw new ApiClientError(
        payload.error.code,
        response.status,
        payload.error.details ?? [],
        payload.error.requestId,
        payload.error.message,
      );
    }
    throw new ApiClientError(
      "COMMON_INTERNAL_ERROR",
      response.status,
      [],
      response.headers.get("x-request-id") ?? undefined,
    );
  }
  return payload;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const accessTokenRef = useRef<string | null>(null);
  const refreshPromiseRef = useRef<Promise<string | null> | null>(null);

  const [user, setUser] = useState<UserDto | null>(null);
  const [effectivePermissions, setEffectivePermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshAccessToken = useCallback(async (): Promise<string | null> => {
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const promise = (async () => {
      try {
        const res = await fetch(`${getApiBase()}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });
        const data = await parseApiResponse<AuthRefreshDto>(res);
        accessTokenRef.current = data.data.accessToken;
        return data.data.accessToken;
      } catch {
        accessTokenRef.current = null;
        return null;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    refreshPromiseRef.current = promise;
    return promise;
  }, []);

  const authedFetch = useCallback(
    async <T,>(path: string, init?: RequestInit): Promise<ApiSuccess<T>> => {
      const execute = async (token: string | null) => {
        const headers = new Headers(init?.headers);
        if (token) {
          headers.set("Authorization", `Bearer ${token}`);
        }
        if (init?.body && !headers.has("Content-Type")) {
          headers.set("Content-Type", "application/json");
        }
        const response = await fetch(`${getApiBase()}/${path.replace(/^\//, "")}`, {
          ...init,
          headers,
          credentials: "include",
        });
        return parseApiResponse<T>(response);
      };

      try {
        return await execute(accessTokenRef.current);
      } catch (error) {
        if (error instanceof ApiClientError && error.code === "AUTH_TOKEN_EXPIRED") {
          const nextToken = await refreshAccessToken();
          if (nextToken) {
            return execute(nextToken);
          }
          setUser(null);
          setEffectivePermissions([]);
        }
        throw error;
      }
    },
    [refreshAccessToken],
  );

  useEffect(() => {
    let active = true;
    (async () => {
      const token = await refreshAccessToken();
      if (!active) return;
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const me = await authedFetch<AuthMeDto>("auth/me");
        if (!active) return;
        setUser(me.data.user);
        setEffectivePermissions(me.data.effectivePermissions);
      } catch {
        if (!active) return;
        accessTokenRef.current = null;
        setUser(null);
        setEffectivePermissions([]);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [authedFetch, refreshAccessToken]);

  const login = useCallback(
    async (identifier: string, password: string): Promise<AuthLoginDto> => {
      const response = await fetch(`${getApiBase()}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ identifier, password }),
      });
      const result = await parseApiResponse<AuthLoginDto>(response);
      accessTokenRef.current = result.data.accessToken;
      setUser(result.data.user);
      setEffectivePermissions(result.data.effectivePermissions);
      queryClient.clear();
      return result.data;
    },
    [queryClient],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await fetch(`${getApiBase()}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      accessTokenRef.current = null;
      setUser(null);
      setEffectivePermissions([]);
      queryClient.clear();
    }
  }, [queryClient]);

  const hasPermission = useCallback(
    (permission: string) =>
      effectivePermissions.includes("*") || effectivePermissions.includes(permission),
    [effectivePermissions],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      effectivePermissions,
      isLoading,
      isAuthenticated: Boolean(user),
      hasPermission,
      login,
      logout,
      authedFetch,
    }),
    [user, effectivePermissions, isLoading, hasPermission, login, logout, authedFetch],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
