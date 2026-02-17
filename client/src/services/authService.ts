import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { ApiResponse, LoginForm, RegisterForm, User } from '@/types';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth-storage');
    if (token) {
      try {
        const authData = JSON.parse(token);
        if (authData.state?.token) {
          config.headers.Authorization = `Bearer ${authData.state.token}`;
        }
      } catch (error) {
        console.error('Error parsing auth token:', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('auth-storage');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  /**
   * User login
   */
  async login(credentials: LoginForm): Promise<ApiResponse<{ user: User; token: string }>> {
    try {
      const response = await api.post('/auth/login', credentials);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Login failed',
      };
    }
  },

  /**
   * User registration
   */
  async register(userData: RegisterForm): Promise<ApiResponse<{ user: User; token: string }>> {
    try {
      const response = await api.post('/auth/register', userData);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Registration failed',
      };
    }
  },

  /**
   * User logout
   */
  async logout(): Promise<ApiResponse> {
    try {
      await api.post('/auth/logout');
      return {
        success: true,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Logout failed',
      };
    }
  },

  /**
   * Get current user data
   */
  async getCurrentUser(): Promise<ApiResponse<User>> {
    try {
      const response = await api.get('/auth/me');
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to get user data',
      };
    }
  },

  /**
   * Refresh authentication token
   */
  async refreshToken(): Promise<ApiResponse<{ user: User; token: string }>> {
    try {
      const response = await api.post('/auth/refresh');
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Token refresh failed',
      };
    }
  },

  /**
   * Update user profile
   */
  async updateProfile(userData: Partial<User>): Promise<ApiResponse<User>> {
    try {
      const response = await api.put('/auth/profile', userData);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Profile update failed',
      };
    }
  },

  /**
   * Change password
   */
  async changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<ApiResponse> {
    try {
      await api.put('/auth/password', data);
      return {
        success: true,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Password change failed',
      };
    }
  },

  /**
   * Upload user avatar
   */
  async uploadAvatar(file: File): Promise<ApiResponse<{ avatarUrl: string }>> {
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await api.post('/auth/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Avatar upload failed',
      };
    }
  },

  /**
   * Request password reset
   */
  async resetPasswordRequest(email: string): Promise<ApiResponse> {
    try {
      await api.post('/auth/reset-password', { email });
      return {
        success: true,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Reset request failed',
      };
    }
  },

  /**
   * Confirm password reset
   */
  async resetPasswordConfirm(data: {
    token: string;
    password: string;
  }): Promise<ApiResponse> {
    try {
      await api.post('/auth/reset-password/confirm', data);
      return {
        success: true,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Password reset failed',
      };
    }
  },

  /**
   * Verify email address
   */
  async verifyEmail(token: string): Promise<ApiResponse> {
    try {
      await api.post('/auth/verify-email', { token });
      return {
        success: true,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Email verification failed',
      };
    }
  },

  /**
   * Resend email verification
   */
  async resendVerification(): Promise<ApiResponse> {
    try {
      await api.post('/auth/resend-verification');
      return {
        success: true,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to resend verification',
      };
    }
  },

  /**
   * Delete user account
   */
  async deleteAccount(password: string): Promise<ApiResponse> {
    try {
      await api.delete('/auth/account', { data: { password } });
      return {
        success: true,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Account deletion failed',
      };
    }
  },

  /**
   * Get user statistics
   */
  async getUserStats(userId?: string): Promise<ApiResponse<any>> {
    try {
      const url = userId ? `/auth/stats/${userId}` : '/auth/stats';
      const response = await api.get(url);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to get user stats',
      };
    }
  },

  /**
   * Search users
   */
  async searchUsers(query: string, limit: number = 10): Promise<ApiResponse<User[]>> {
    try {
      const response = await api.get('/auth/search', {
        params: { q: query, limit },
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'User search failed',
      };
    }
  },
};