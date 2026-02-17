import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AuthState, User, LoginForm, RegisterForm } from '@/types';
import { authService } from '@services/authService';
import toast from 'react-hot-toast';

interface AuthStore extends AuthState {
  // Actions
  login: (credentials: LoginForm) => Promise<void>;
  register: (userData: RegisterForm) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  initializeAuth: () => Promise<void>;
  refreshToken: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,

      // Actions
      login: async (credentials: LoginForm) => {
        try {
          set({ isLoading: true });
          const response = await authService.login(credentials);
          
          if (response.success && response.data) {
            const { user, token } = response.data;
            
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
            
            toast.success(`Welcome back, ${user.username}!`);
          } else {
            throw new Error(response.error || 'Login failed');
          }
        } catch (error) {
          set({ isLoading: false });
          const message = error instanceof Error ? error.message : 'Login failed';
          toast.error(message);
          throw error;
        }
      },

      register: async (userData: RegisterForm) => {
        try {
          set({ isLoading: true });
          const response = await authService.register(userData);
          
          if (response.success && response.data) {
            const { user, token } = response.data;
            
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
            
            toast.success(`Welcome to Chess Platform, ${user.username}!`);
          } else {
            throw new Error(response.error || 'Registration failed');
          }
        } catch (error) {
          set({ isLoading: false });
          const message = error instanceof Error ? error.message : 'Registration failed';
          toast.error(message);
          throw error;
        }
      },

      logout: async () => {
        try {
          const { token } = get();
          
          if (token) {
            await authService.logout();
          }
          
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
          
          // Clear localStorage
          localStorage.removeItem('auth-storage');
          
          toast.success('Logged out successfully');
        } catch (error) {
          console.error('Logout error:', error);
          // Still clear local state even if API call fails
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
          
          localStorage.removeItem('auth-storage');
        }
      },

      updateUser: (userData: Partial<User>) => {
        const { user } = get();
        if (user) {
          set({
            user: { ...user, ...userData },
          });
        }
      },

      initializeAuth: async () => {
        try {
          const { token } = get();
          
          if (!token) {
            set({ isLoading: false, isAuthenticated: false });
            return;
          }

          // Validate token and get user data
          const response = await authService.getCurrentUser();
          
          if (response.success && response.data) {
            set({
              user: response.data,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            // Token is invalid, clear auth state
            set({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoading: false,
            });
            
            localStorage.removeItem('auth-storage');
          }
        } catch (error) {
          console.error('Auth initialization error:', error);
          
          // Clear auth state on error
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
          
          localStorage.removeItem('auth-storage');
        }
      },

      refreshToken: async () => {
        try {
          const { token } = get();
          
          if (!token) {
            throw new Error('No token to refresh');
          }

          const response = await authService.refreshToken();
          
          if (response.success && response.data) {
            set({
              token: response.data.token,
              user: response.data.user,
              isAuthenticated: true,
            });
          } else {
            throw new Error('Token refresh failed');
          }
        } catch (error) {
          console.error('Token refresh error:', error);
          
          // Logout on refresh failure
          get().logout();
          throw error;
        }
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Auto-refresh token before expiry
let refreshTimeout: NodeJS.Timeout;

const setupTokenRefresh = () => {
  const { token, refreshToken } = useAuthStore.getState();
  
  if (!token) return;

  // Parse JWT to get expiry time
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiryTime = payload.exp * 1000;
    const currentTime = Date.now();
    const timeUntilExpiry = expiryTime - currentTime;
    
    // Refresh 5 minutes before expiry
    const refreshTime = Math.max(timeUntilExpiry - 5 * 60 * 1000, 0);
    
    clearTimeout(refreshTimeout);
    refreshTimeout = setTimeout(async () => {
      try {
        await refreshToken();
        setupTokenRefresh(); // Setup next refresh
      } catch (error) {
        console.error('Auto token refresh failed:', error);
      }
    }, refreshTime);
  } catch (error) {
    console.error('Failed to parse token for refresh:', error);
  }
};

// Initialize token refresh when store is created
useAuthStore.subscribe(
  (state) => state.token,
  (token) => {
    if (token) {
      setupTokenRefresh();
    } else {
      clearTimeout(refreshTimeout);
    }
  }
);