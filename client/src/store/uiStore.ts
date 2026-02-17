import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AppTheme, ChessTheme, PieceSet, Notification } from '@/types';

// Default themes
const defaultChessThemes: ChessTheme[] = [
  {
    id: 'classic',
    name: 'Classic',
    lightSquare: '#f0d9b5',
    darkSquare: '#b58863',
    highlightColor: '#646f40',
    lastMoveColor: '#646f40',
    checkColor: '#ff6b6b',
    boardBorder: '#8b4513',
    coordinates: '#8b4513',
  },
  {
    id: 'dark',
    name: 'Dark',
    lightSquare: '#404040',
    darkSquare: '#2a2a2a',
    highlightColor: '#4a90e2',
    lastMoveColor: '#4a90e2',
    checkColor: '#e74c3c',
    boardBorder: '#1a1a1a',
    coordinates: '#cccccc',
  },
  {
    id: 'neon',
    name: 'Neon',
    lightSquare: '#1a1a2e',
    darkSquare: '#16213e',
    highlightColor: '#00ff88',
    lastMoveColor: '#00ff88',
    checkColor: '#ff0080',
    boardBorder: '#0f3460',
    coordinates: '#00ff88',
  },
  {
    id: 'wooden',
    name: 'Wooden',
    lightSquare: '#d4b896',
    darkSquare: '#a47449',
    highlightColor: '#8b6914',
    lastMoveColor: '#8b6914',
    checkColor: '#dc143c',
    boardBorder: '#654321',
    coordinates: '#654321',
  },
  {
    id: 'glass',
    name: 'Glass',
    lightSquare: '#e8f4fd',
    darkSquare: '#b3d9f2',
    highlightColor: '#4a90e2',
    lastMoveColor: '#4a90e2',
    checkColor: '#e74c3c',
    boardBorder: '#87ceeb',
    coordinates: '#4682b4',
  },
];

const defaultPieceSets: PieceSet[] = [
  {
    id: 'classic',
    name: 'Classic',
    path: '/pieces/classic',
    style: 'classic',
  },
  {
    id: 'modern',
    name: 'Modern',
    path: '/pieces/modern',
    style: 'modern',
  },
  {
    id: 'fantasy',
    name: 'Fantasy',
    path: '/pieces/fantasy',
    style: 'fantasy',
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    path: '/pieces/minimalist',
    style: 'minimalist',
  },
];

interface UIStore {
  // State
  theme: AppTheme;
  sidebarOpen: boolean;
  modalOpen: string | null;
  notifications: Notification[];
  isLoading: boolean;
  chessThemes: ChessTheme[];
  pieceSets: PieceSet[];

  // Actions
  setTheme: (theme: Partial<AppTheme>) => void;
  setChessTheme: (themeId: string) => void;
  setPieceSet: (pieceSetId: string) => void;
  toggleThemeMode: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  openModal: (modal: string) => void;
  closeModal: () => void;
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  setLoading: (loading: boolean) => void;
  initializeTheme: () => Promise<void>;
  addCustomChessTheme: (theme: ChessTheme) => void;
  removeCustomChessTheme: (themeId: string) => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set, get) => ({
      // Initial state
      theme: {
        mode: 'light',
        chess: defaultChessThemes[0],
        pieces: defaultPieceSets[0],
      },
      sidebarOpen: true,
      modalOpen: null,
      notifications: [],
      isLoading: false,
      chessThemes: defaultChessThemes,
      pieceSets: defaultPieceSets,

      // Actions
      setTheme: (newTheme: Partial<AppTheme>) => {
        const { theme } = get();
        set({
          theme: { ...theme, ...newTheme },
        });
      },

      setChessTheme: (themeId: string) => {
        const { chessThemes, theme } = get();
        const chessTheme = chessThemes.find(t => t.id === themeId);
        
        if (chessTheme) {
          set({
            theme: { ...theme, chess: chessTheme },
          });
        }
      },

      setPieceSet: (pieceSetId: string) => {
        const { pieceSets, theme } = get();
        const pieceSet = pieceSets.find(p => p.id === pieceSetId);
        
        if (pieceSet) {
          set({
            theme: { ...theme, pieces: pieceSet },
          });
        }
      },

      toggleThemeMode: () => {
        const { theme } = get();
        set({
          theme: {
            ...theme,
            mode: theme.mode === 'light' ? 'dark' : 'light',
          },
        });
      },

      setSidebarOpen: (open: boolean) => {
        set({ sidebarOpen: open });
      },

      toggleSidebar: () => {
        const { sidebarOpen } = get();
        set({ sidebarOpen: !sidebarOpen });
      },

      openModal: (modal: string) => {
        set({ modalOpen: modal });
      },

      closeModal: () => {
        set({ modalOpen: null });
      },

      addNotification: (notification: Omit<Notification, 'id'>) => {
        const id = Math.random().toString(36).substr(2, 9);
        const newNotification: Notification = {
          ...notification,
          id,
        };

        set((state) => ({
          notifications: [...state.notifications, newNotification],
        }));

        // Auto-remove notification after duration
        const duration = notification.duration || 5000;
        setTimeout(() => {
          get().removeNotification(id);
        }, duration);
      },

      removeNotification: (id: string) => {
        set((state) => ({
          notifications: state.notifications.filter(n => n.id !== id),
        }));
      },

      clearNotifications: () => {
        set({ notifications: [] });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      initializeTheme: async () => {
        try {
          // Load any saved custom themes from API or localStorage
          const savedCustomThemes = localStorage.getItem('custom-chess-themes');
          if (savedCustomThemes) {
            const customThemes = JSON.parse(savedCustomThemes);
            set((state) => ({
              chessThemes: [...defaultChessThemes, ...customThemes],
            }));
          }

          // Apply system theme preference if no saved preference
          const { theme } = get();
          if (!localStorage.getItem('ui-storage')) {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            set({
              theme: {
                ...theme,
                mode: prefersDark ? 'dark' : 'light',
              },
            });
          }

          // Listen for system theme changes
          const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
          const handleChange = (e: MediaQueryListEvent) => {
            const { theme } = get();
            set({
              theme: {
                ...theme,
                mode: e.matches ? 'dark' : 'light',
              },
            });
          };

          mediaQuery.addEventListener('change', handleChange);

          return () => {
            mediaQuery.removeEventListener('change', handleChange);
          };
        } catch (error) {
          console.error('Failed to initialize theme:', error);
        }
      },

      addCustomChessTheme: (theme: ChessTheme) => {
        set((state) => {
          const newThemes = [...state.chessThemes, theme];
          
          // Save to localStorage
          const customThemes = newThemes.filter(t => 
            !defaultChessThemes.some(dt => dt.id === t.id)
          );
          localStorage.setItem('custom-chess-themes', JSON.stringify(customThemes));
          
          return { chessThemes: newThemes };
        });
      },

      removeCustomChessTheme: (themeId: string) => {
        set((state) => {
          // Don't allow removing default themes
          if (defaultChessThemes.some(t => t.id === themeId)) {
            return state;
          }

          const newThemes = state.chessThemes.filter(t => t.id !== themeId);
          
          // Save to localStorage
          const customThemes = newThemes.filter(t => 
            !defaultChessThemes.some(dt => dt.id === t.id)
          );
          localStorage.setItem('custom-chess-themes', JSON.stringify(customThemes));
          
          // If the removed theme was active, switch to default
          const newState: Partial<UIStore> = { chessThemes: newThemes };
          if (state.theme.chess.id === themeId) {
            newState.theme = {
              ...state.theme,
              chess: defaultChessThemes[0],
            };
          }
          
          return newState;
        });
      },
    }),
    {
      name: 'ui-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);

// Utility functions for notifications
export const notify = {
  success: (title: string, message: string = '') => {
    useUIStore.getState().addNotification({
      type: 'success',
      title,
      message,
      duration: 4000,
    });
  },
  
  error: (title: string, message: string = '') => {
    useUIStore.getState().addNotification({
      type: 'error',
      title,
      message,
      duration: 6000,
    });
  },
  
  warning: (title: string, message: string = '') => {
    useUIStore.getState().addNotification({
      type: 'warning',
      title,
      message,
      duration: 5000,
    });
  },
  
  info: (title: string, message: string = '') => {
    useUIStore.getState().addNotification({
      type: 'info',
      title,
      message,
      duration: 4000,
    });
  },
};

// Media query hook for responsive sidebar
export const useResponsiveSidebar = () => {
  const { setSidebarOpen } = useUIStore();

  React.useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1024px)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      setSidebarOpen(!e.matches);
    };

    // Set initial state
    setSidebarOpen(!mediaQuery.matches);
    
    mediaQuery.addEventListener('change', handleChange);
    
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [setSidebarOpen]);
};