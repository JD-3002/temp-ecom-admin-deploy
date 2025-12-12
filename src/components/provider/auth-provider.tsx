"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

const AuthContext = React.createContext<{
  isLoggedIn: boolean;
  checkAuth: () => Promise<void>;
  logout: () => void;
}>({
  isLoggedIn: false,
  checkAuth: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [isInitialized, setIsInitialized] = React.useState(false);
  const router = useRouter();

  const logout = React.useCallback(() => {
    setIsLoggedIn(false);
    document.cookie =
      "vbm_admin_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    router.push("/login");
  }, [router]);

  const checkAuth = React.useCallback(async () => {
    try {
      const res = await fetch("/api/auth/status", {
        credentials: "include", // Ensure cookies are sent
      });

      if (res.ok) {
        setIsLoggedIn(true);
      } else {
        console.log("Auth check failed, redirecting to login");
        logout();
      }
    } catch (error) {
      console.error("Auth check failed: ", error);
      logout();
    }
  }, [logout]);

  // Initial auth check
  React.useEffect(() => {
    checkAuth().finally(() => setIsInitialized(true));
  }, [checkAuth]);

  // Set up periodic auth checks
  React.useEffect(() => {
    if (!isInitialized) return;

    const interval = setInterval(() => {
      checkAuth();
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [checkAuth, isInitialized]);

  // Set up API response interceptor for 401 errors
  React.useEffect(() => {
    const originalFetch = window.fetch;

    window.fetch = async (...args) => {
      const response = await originalFetch(...args);

      // If we get a 401 from any API call, logout
      if (response.status === 401) {
        logout();
      }

      return response;
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, [logout]);

  // Don't render children until auth is initialized
  if (!isInitialized) {
    return <div>Loading...</div>; // Or your loading component
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, checkAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return React.useContext(AuthContext);
}
