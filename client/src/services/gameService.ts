import axios from 'axios';
import { ApiResponse, Game, Move, GameType, TimeControl } from '@/types';

const api = axios.create({
  baseURL: import.meta.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Add auth token to requests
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

export const gameService = {
  /**
   * Create a new game
   */
  async createGame(data: {
    opponent?: string;
    timeControl: TimeControl;
    rated: boolean;
    private: boolean;
    gameType: GameType;
  }): Promise<ApiResponse<Game>> {
    try {
      const response = await api.post('/games', data);
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to create game',
      };
    }
  },

  /**
   * Join an existing game
   */
  async joinGame(gameId: string): Promise<ApiResponse<Game>> {
    try {
      const response = await api.post(`/games/${gameId}/join`);
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to join game',
      };
    }
  },

  /**
   * Make a move in a game
   */
  async makeMove(gameId: string, move: Move): Promise<ApiResponse<Game>> {
    try {
      const response = await api.post(`/games/${gameId}/moves`, move);
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to make move',
      };
    }
  },

  /**
   * Get game details
   */
  async getGame(gameId: string): Promise<ApiResponse<Game>> {
    try {
      const response = await api.get(`/games/${gameId}`);
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to get game',
      };
    }
  },

  /**
   * Get user's games
   */
  async getUserGames(userId?: string): Promise<ApiResponse<Game[]>> {
    try {
      const url = userId ? `/games/user/${userId}` : '/games/mine';
      const response = await api.get(url);
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to get user games',
      };
    }
  },

  /**
   * Resign from a game
   */
  async resignGame(gameId: string): Promise<ApiResponse> {
    try {
      await api.post(`/games/${gameId}/resign`);
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to resign',
      };
    }
  },

  /**
   * Offer a draw
   */
  async offerDraw(gameId: string): Promise<ApiResponse> {
    try {
      await api.post(`/games/${gameId}/draw-offer`);
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to offer draw',
      };
    }
  },

  /**
   * Create AI game
   */
  async createAIGame(data: {
    aiPersonality: string;
    timeControl: TimeControl;
    rated: boolean;
  }): Promise<ApiResponse<Game>> {
    try {
      const response = await api.post('/games/ai', data);
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to create AI game',
      };
    }
  },
};