import axios from 'axios';
import { ApiResponse, Tournament, CreateTournamentForm } from '@/types';

const api = axios.create({
  baseURL: import.meta.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Add auth interceptor
api.interceptors.request.use((config) => {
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
});

export const tournamentService = {
  /**
   * Get all tournaments
   */
  async getTournaments(filters?: any): Promise<ApiResponse<Tournament[]>> {
    try {
      const response = await api.get('/tournaments', { params: filters });
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to get tournaments',
      };
    }
  },

  /**
   * Get tournament by ID
   */
  async getTournament(id: string): Promise<ApiResponse<Tournament>> {
    try {
      const response = await api.get(`/tournaments/${id}`);
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Tournament not found',
      };
    }
  },

  /**
   * Create new tournament
   */
  async createTournament(data: CreateTournamentForm): Promise<ApiResponse<Tournament>> {
    try {
      const response = await api.post('/tournaments', data);
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to create tournament',
      };
    }
  },

  /**
   * Join tournament
   */
  async joinTournament(id: string): Promise<ApiResponse<Tournament>> {
    try {
      const response = await api.post(`/tournaments/${id}/join`);
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to join tournament',
      };
    }
  },

  /**
   * Leave tournament
   */
  async leaveTournament(id: string): Promise<ApiResponse<Tournament>> {
    try {
      const response = await api.post(`/tournaments/${id}/leave`);
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to leave tournament',
      };
    }
  },

  /**
   * Start tournament
   */
  async startTournament(id: string): Promise<ApiResponse<Tournament>> {
    try {
      const response = await api.post(`/tournaments/${id}/start`);
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to start tournament',
      };
    }
  },

  /**
   * Get user tournaments
   */
  async getUserTournaments(userId: string): Promise<ApiResponse<Tournament[]>> {
    try {
      const response = await api.get(`/tournaments/user/${userId}`);
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to get user tournaments',
      };
    }
  },
};