import { ChessTheme, PieceSet } from '@/types';

export const themeService = {
  /**
   * Load custom themes from API or localStorage
   */
  async loadCustomThemes(): Promise<ChessTheme[]> {
    try {
      // Try to load from localStorage first
      const savedThemes = localStorage.getItem('custom-chess-themes');
      if (savedThemes) {
        return JSON.parse(savedThemes);
      }

      // In a real app, you might load from an API
      // const response = await api.get('/themes');
      // return response.data;

      return [];
    } catch (error) {
      console.error('Failed to load custom themes:', error);
      return [];
    }
  },

  /**
   * Save custom theme
   */
  saveCustomTheme(theme: ChessTheme): void {
    try {
      const existingThemes = this.loadCustomThemes();
      const updatedThemes = [...existingThemes, theme];
      localStorage.setItem('custom-chess-themes', JSON.stringify(updatedThemes));
    } catch (error) {
      console.error('Failed to save custom theme:', error);
    }
  },

  /**
   * Delete custom theme
   */
  deleteCustomTheme(themeId: string): void {
    try {
      const existingThemes = this.loadCustomThemes();
      const updatedThemes = existingThemes.filter(t => t.id !== themeId);
      localStorage.setItem('custom-chess-themes', JSON.stringify(updatedThemes));
    } catch (error) {
      console.error('Failed to delete custom theme:', error);
    }
  },

  /**
   * Apply theme to CSS variables
   */
  applyTheme(theme: ChessTheme): void {
    const root = document.documentElement;
    
    root.style.setProperty('--chess-light-square', theme.lightSquare);
    root.style.setProperty('--chess-dark-square', theme.darkSquare);
    root.style.setProperty('--chess-highlight', theme.highlightColor);
    root.style.setProperty('--chess-last-move', theme.lastMoveColor);
    root.style.setProperty('--chess-check', theme.checkColor);
    root.style.setProperty('--chess-border', theme.boardBorder);
    root.style.setProperty('--chess-coordinates', theme.coordinates);
  },

  /**
   * Generate theme from colors
   */
  generateTheme(
    name: string,
    lightSquare: string,
    darkSquare: string,
    accent: string
  ): ChessTheme {
    return {
      id: `custom-${Date.now()}`,
      name,
      lightSquare,
      darkSquare,
      highlightColor: accent,
      lastMoveColor: accent,
      checkColor: '#ff6b6b',
      boardBorder: darkSquare,
      coordinates: darkSquare,
    };
  },

  /**
   * Validate theme colors
   */
  validateTheme(theme: ChessTheme): boolean {
    const isValidColor = (color: string) => {
      const s = new Option().style;
      s.color = color;
      return s.color !== '';
    };

    return (
      isValidColor(theme.lightSquare) &&
      isValidColor(theme.darkSquare) &&
      isValidColor(theme.highlightColor) &&
      isValidColor(theme.lastMoveColor) &&
      isValidColor(theme.checkColor)
    );
  },
};