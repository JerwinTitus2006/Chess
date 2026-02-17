import axios from 'axios';
import { ApiResponse, EngineAnalysis } from '@/types';

const api = axios.create({
  baseURL: import.meta.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

export const engineService = {
  /**
   * Get the best move for a position
   */
  async getBestMove(
    fen: string, 
    config?: { depth?: number; skill?: number }
  ): Promise<ApiResponse<{ bestMove: string; evaluation: number }>> {
    try {
      const response = await api.post('/engine/bestmove', { fen, ...config });
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to get best move',
      };
    }
  },

  /**
   * Analyze a chess position
   */
  async analyzePosition(
    fen: string, 
    config?: { depth?: number; multiPV?: number }
  ): Promise<ApiResponse<EngineAnalysis>> {
    try {
      const response = await api.post('/engine/analyze', { fen, ...config });
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to analyze position',
      };
    }
  },

  /**
   * Evaluate a position
   */
  async evaluatePosition(fen: string): Promise<ApiResponse<{ evaluation: number }>> {
    try {
      const response = await api.post('/engine/eval', { fen });
      return { success: true, data: response.data };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to evaluate position',
      };
    }
  },
};