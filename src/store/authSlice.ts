import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { User } from "../types";

interface AuthState {
  user: User | null;
  isInitialized: boolean;
  error: string | null;
  isLoggingOut: boolean;
}

const initialState: AuthState = {
  user: null,
  isInitialized: false,
  error: null,
  isLoggingOut: false,
};

// Helper function to clear auth cookies
const clearAuthCookies = () => {
  if (typeof document !== "undefined") {
    const cookies = ['access_token', 'refresh_token'];
    cookies.forEach(cookieName => {
      // Clear for current path
      document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;`;
      // Clear for root domain
      document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${window.location.hostname};`;
      // Clear with SameSite attributes
      document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax;`;
    });
  }
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.error = null;
    },
    clearUser: (state) => {
      state.user = null;
    },
    setInitialized: (state, action: PayloadAction<boolean>) => {
      state.isInitialized = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    setLoggingOut: (state, action: PayloadAction<boolean>) => {
      state.isLoggingOut = action.payload;
    },
    // Unified logout action
    logoutUser: (state) => {
      state.user = null;
      state.error = null;
      state.isInitialized = true;
      state.isLoggingOut = false;
      
      // Clear cookies
      clearAuthCookies();
      
      // Clear any stored tokens from localStorage/sessionStorage if you use them
      if (typeof window !== "undefined") {
        localStorage.removeItem('auth_token');
        sessionStorage.removeItem('auth_token');
      }
    },
  },
});

export const {
  setUser,
  clearUser,
  setInitialized,
  setError,
  clearError,
  setLoggingOut,
  logoutUser,
} = authSlice.actions;

export default authSlice.reducer;