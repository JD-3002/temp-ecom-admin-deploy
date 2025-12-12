import axios from "axios";
import { BaseUrl } from "../base-url";

const BASE_URL = BaseUrl();

const CONFIG = {
  baseURL: `${BASE_URL}/api`,
  timeout: 20000,
  timeoutErrorMessage: "Waiting for too long ... aborting!",
};

const http = axios.create(CONFIG);

// Function to decode JWT token and check expiration
const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const currentTime = Math.floor(Date.now() / 1000);
    return payload.exp < currentTime;
  } catch (error) {
    return true; // If we can't decode, assume expired
  }
};

// Function to get all cookies
const getAllCookies = (): Record<string, string> => {
  const cookies: Record<string, string> = {};
  document.cookie.split(";").forEach((cookie) => {
    const [name, value] = cookie.trim().split("=");
    if (name && value) {
      cookies[name] = value;
    }
  });
  return cookies;
};

// Function to clear cookies thoroughly
const clearCookieThoroughly = (cookieName: string) => {
  const cookieOptions = [
    // Standard path
    `; path=/`,
    // Root path
    `; path=/; domain=${window.location.hostname}`,
    // Without domain
    `; path=/; domain=`,
    // Secure cookies
    `; path=/; secure`,
    // All combinations
    `; path=/; domain=${window.location.hostname}; secure`,
    `; path=/; domain=${window.location.hostname}; secure; samesite=strict`,
    `; path=/; domain=${window.location.hostname}; secure; samesite=lax`,
    `; path=/; domain=${window.location.hostname}; secure; samesite=none`,
    // Try with different paths
    `; path=/dashboard`,
    `; path=/api`,
    `; path=/auth`,
  ];

  // Clear with different expiration dates
  const expirationDates = [
    "Thu, 01 Jan 1970 00:00:00 UTC",
    "Thu, 01 Jan 1970 00:00:00 GMT",
    "Thu, 01 Jan 1970 00:00:00",
    "Thu, 01 Jan 1970 00:00:00 UTC; max-age=0",
    "Thu, 01 Jan 1970 00:00:00 GMT; max-age=0",
  ];

  expirationDates.forEach((expDate) => {
    cookieOptions.forEach((options) => {
      document.cookie = `${cookieName}=; expires=${expDate}${options}`;
      document.cookie = `${cookieName}=deleted; expires=${expDate}${options}`;
    });
  });

  // Also try clearing with empty value
  cookieOptions.forEach((options) => {
    document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC${options}`;
  });
};

// Function to check and clear expired tokens
const checkAndClearExpiredTokens = () => {
  const cookies = getAllCookies();
  const authCookies = ["user_token", "token", "refresh_token", "accessToken"];

  let hasExpiredToken = false;

  authCookies.forEach((cookieName) => {
    const token = cookies[cookieName];
    if (token && isTokenExpired(token)) {
      console.log(`Token ${cookieName} is expired, clearing...`);
      clearCookieThoroughly(cookieName);
      hasExpiredToken = true;
    }
  });

  if (hasExpiredToken) {
    // Clear all storage
    if (window.localStorage) {
      localStorage.removeItem("userInfo");
      localStorage.removeItem("user");
      localStorage.removeItem("auth");
    }

    if (window.sessionStorage) {
      sessionStorage.clear();
    }

    // Call logout and redirect
    try {
      import("@/lib/store/auth").then((mod) => {
        if (mod && mod.useAuthStore && mod.useAuthStore.getState) {
          mod.useAuthStore.getState().logout?.();
        }
        // Only redirect if we're not already on login page
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      });
    } catch (e) {
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
  }
};

// Initialize token checking when the module loads
if (typeof window !== "undefined") {
  // Check tokens immediately
  checkAndClearExpiredTokens();

  // Check tokens every 30 seconds
  setInterval(checkAndClearExpiredTokens, 30000);

  // Check tokens when the page becomes visible (user comes back to tab)
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      checkAndClearExpiredTokens();
    }
  });

  // Check tokens when window gains focus
  window.addEventListener("focus", checkAndClearExpiredTokens);
}

// Robust 401 handler: clear token, clear user info, logout, redirect
if (typeof window !== "undefined") {
  http.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        // Clear all auth-related cookies thoroughly
        const authCookies = [
          "user_token",
          "token",
          "refresh_token",
          "accessToken",
        ];

        authCookies.forEach(clearCookieThoroughly);

        // Clear user info from localStorage
        if (window.localStorage) {
          localStorage.removeItem("userInfo");
          localStorage.removeItem("user");
          localStorage.removeItem("auth");
        }

        // Clear sessionStorage as well
        if (window.sessionStorage) {
          sessionStorage.clear();
        }

        // Call Zustand logout if available
        try {
          // Dynamically import the store to avoid SSR issues
          import("@/lib/store/auth").then((mod) => {
            if (mod && mod.useAuthStore && mod.useAuthStore.getState) {
              mod.useAuthStore.getState().logout?.();
            }
            // Redirect to login after state is cleared
            window.location.href = "/login";
          });
        } catch (e) {
          // Fallback: just redirect
          window.location.href = "/login";
        }
      }
      return Promise.reject(error);
    },
  );
}

export default http;
