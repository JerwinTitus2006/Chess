import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { Chess } from 'chess.js';
import { 
  Game, 
  Move, 
  EngineAnalysis, 
  AIPersonality, 
  GameType, 
  TimeControl,
  Player,
  GameStatus 
} from '@/types';
import { gameService } from '@services/gameService';
import { engineService } from '@services/engineService';
import { notify } from './uiStore';

// AI Personalities (Chess Legends)
const aiPersonalities: AIPersonality[] = [
  {
    id: 'steinitz',
    name: 'Wilhelm Steinitz',
    description: 'The first World Champion, father of positional play',
    era: '1886-1894',
    rating: 2400,
    style: 'Positional, defensive, strategic planning',
    config: {
      depth: 12,
      skill: 15,
      contempt: 10,
      randomness: 5,
      threads: 1,
      hash: 64,
    },
    avatar: '/avatars/steinitz.jpg',
    biography: 'Wilhelm Steinitz was the first official World Chess Champion...',
    achievements: ['First World Champion (1886)', 'Developed positional theory', 'Created modern chess principles'],
  },
  {
    id: 'morphy',
    name: 'Paul Morphy',
    description: 'The master of tactics and rapid development',
    era: '1850s-1860s',
    rating: 2500,
    style: 'Aggressive, tactical, brilliant combinations',
    config: {
      depth: 14,
      skill: 18,
      contempt: -10,
      randomness: 8,
      threads: 1,
      hash: 128,
    },
    avatar: '/avatars/morphy.jpg',
    biography: 'Paul Morphy was an American chess player widely considered...',
    achievements: ['Dominated chess in the 1850s', 'Known for brilliant tactical play', 'Influenced modern opening theory'],
  },
  {
    id: 'lasker',
    name: 'Emanuel Lasker',
    description: 'Psychological chess master, longest reigning champion',
    era: '1894-1921',
    rating: 2450,
    style: 'Psychological, practical, adaptable',
    config: {
      depth: 13,
      skill: 16,
      contempt: 15,
      randomness: 12,
      threads: 1,
      hash: 96,
    },
    avatar: '/avatars/lasker.jpg',
    biography: 'Emanuel Lasker was a German chess player and mathematician...',
    achievements: ['World Champion for 27 years', 'Master of psychology', 'Brilliant endgame technique'],
  },
  {
    id: 'capablanca',
    name: 'José Raúl Capablanca',
    description: 'The chess machine, master of endgames',
    era: '1921-1927',
    rating: 2550,
    style: 'Natural, simple, endgame mastery',
    config: {
      depth: 16,
      skill: 20,
      contempt: 0,
      randomness: 3,
      threads: 1,
      hash: 128,
    },
    avatar: '/avatars/capablanca.jpg',
    biography: 'José Raúl Capablanca was a Cuban chess player...',
    achievements: ['World Champion (1921-1927)', 'Unparalleled endgame technique', 'Nearly unbeatable in his prime'],
  },
  {
    id: 'tal',
    name: 'Mikhail Tal',
    description: 'The magician from Riga, master of sacrifices',
    era: '1960-1961',
    rating: 2650,
    style: 'Tactical genius, sacrificial attacks, intuitive play',
    config: {
      depth: 15,
      skill: 19,
      contempt: -20,
      randomness: 15,
      threads: 1,
      hash: 256,
    },
    avatar: '/avatars/tal.jpg',
    biography: 'Mikhail Tal was a Soviet chess player...',
    achievements: ['World Champion (1960-1961)', 'Greatest tactical player ever', 'Eight-time USSR Champion'],
  },
  {
    id: 'fischer',
    name: 'Bobby Fischer',
    description: 'The American chess genius, perfectionist',
    era: '1972-1975',
    rating: 2750,
    style: 'Precise, attacking, theoretical excellence',
    config: {
      depth: 18,
      skill: 20,
      contempt: 5,
      randomness: 2,
      threads: 1,
      hash: 256,
    },
    avatar: '/avatars/fischer.jpg',
    biography: 'Bobby Fischer was an American chess grandmaster...',
    achievements: ['World Champion (1972-1975)', 'Highest rating until Kasparov', 'Revolutionized chess preparation'],
  },
  {
    id: 'kasparov',
    name: 'Garry Kasparov',
    description: 'The beast from Baku, dynamic attacker',
    era: '1985-2000',
    rating: 2800,
    style: 'Dynamic, aggressive, computer-like calculation',
    config: {
      depth: 20,
      skill: 20,
      contempt: -5,
      randomness: 7,
      threads: 2,
      hash: 512,
    },
    avatar: '/avatars/kasparov.jpg',
    biography: 'Garry Kasparov is a Russian chess grandmaster...',
    achievements: ['World Champion (1985-2000)', 'Highest rated player for decades', 'Defeated IBM\'s Deep Blue initially'],
  },
  {
    id: 'karpov',
    name: 'Anatoly Karpov',
    description: 'The python, master of positional squeeze',
    era: '1975-1985',
    rating: 2750,
    style: 'Positional mastery, endgame technique, strategic planning',
    config: {
      depth: 17,
      skill: 19,
      contempt: 20,
      randomness: 4,
      threads: 1,
      hash: 256,
    },
    avatar: '/avatars/karpov.jpg',
    biography: 'Anatoly Karpov is a Russian chess grandmaster...',
    achievements: ['World Champion (1975-1985)', 'Won over 160 tournaments', 'Master of positional play'],
  },
  {
    id: 'kramnik',
    name: 'Vladimir Kramnik',
    description: 'The solid strategist, computer chess pioneer',
    era: '2000-2007',
    rating: 2780,
    style: 'Solid, strategic, excellent preparation',
    config: {
      depth: 19,
      skill: 20,
      contempt: 10,
      randomness: 3,
      threads: 2,
      hash: 512,
    },
    avatar: '/avatars/kramnik.jpg',
    biography: 'Vladimir Kramnik is a Russian chess grandmaster...',
    achievements: ['World Champion (2000-2007)', 'Defeated Kasparov', 'Pioneered computer preparation'],
  },
  {
    id: 'carlsen',
    name: 'Magnus Carlsen',
    description: 'The universal player, current world champion',
    era: '2013-2023',
    rating: 2850,
    style: 'Universal, endgame mastery, psychological pressure',
    config: {
      depth: 22,
      skill: 20,
      contempt: 0,
      randomness: 5,
      threads: 4,
      hash: 1024,
    },
    avatar: '/avatars/carlsen.jpg',
    biography: 'Magnus Carlsen is a Norwegian chess grandmaster...',
    achievements: ['World Champion (2013-2023)', 'Highest rated player ever', 'Multiple format world champion'],
  },
];

interface GameStore {
  // State
  currentGame: Game | null;
  gameHistory: Game[];
  isInGame: boolean;
  isSpectating: boolean;
  chess: Chess | null;
  evaluation: EngineAnalysis | null;
  aiPersonalities: AIPersonality[];
  selectedPersonality: AIPersonality | null;
  isAnalyzing: boolean;
  gameSettings: {
    timeControl: TimeControl;
    color: 'white' | 'black' | 'random';
    rated: boolean;
    private: boolean;
  };

  // Actions
  createGame: (opponent: Player | null, settings: any) => Promise<Game | null>;
  joinGame: (gameId: string) => Promise<void>;
  leaveGame: () => void;
  makeMove: (move: any) => Promise<boolean>;
  setCurrentGame: (game: Game | null) => void;
  updateGame: (game: Game) => void;
  setEvaluation: (evaluation: EngineAnalysis | null) => void;
  analyzePosition: (fen?: string) => Promise<void>;
  getBestMove: (fen?: string) => Promise<string | null>;
  setSelectedPersonality: (personality: AIPersonality | null) => void;
  createAIGame: (personality: AIPersonality, timeControl: TimeControl) => Promise<Game | null>;
  updateGameSettings: (settings: any) => void;
  resignGame: () => Promise<void>;
  offerDraw: () => Promise<void>;
  setSpectating: (spectating: boolean) => void;
  loadGameHistory: () => Promise<void>;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    currentGame: null,
    gameHistory: [],
    isInGame: false,
    isSpectating: false,
    chess: null,
    evaluation: null,
    aiPersonalities,
    selectedPersonality: null,
    isAnalyzing: false,
    gameSettings: {
      timeControl: {
        initial: 600, // 10 minutes
        increment: 5,
        type: 'rapid',
      },
      color: 'random',
      rated: true,
      private: false,
    },

    // Actions
    createGame: async (opponent: Player | null, settings: any) => {
      try {
        const response = await gameService.createGame({
          opponent: opponent?.id,
          timeControl: settings.timeControl,
          rated: settings.rated,
          private: settings.private,
          gameType: opponent ? 'casual' : 'ai' as GameType,
        });

        if (response.success && response.data) {
          const game = response.data;
          const chess = new Chess(game.fen);
          
          set({
            currentGame: game,
            chess,
            isInGame: true,
            isSpectating: false,
          });

          notify.success('Game Created', 'Your game has been created successfully');
          return game;
        }
        
        throw new Error(response.error || 'Failed to create game');
      } catch (error) {
        console.error('Failed to create game:', error);
        notify.error('Game Creation Failed', error instanceof Error ? error.message : 'Unknown error');
        return null;
      }
    },

    joinGame: async (gameId: string) => {
      try {
        const response = await gameService.joinGame(gameId);
        
        if (response.success && response.data) {
          const game = response.data;
          const chess = new Chess(game.fen);
          
          set({
            currentGame: game,
            chess,
            isInGame: true,
            isSpectating: false,
          });

          notify.success('Joined Game', 'You have joined the game');
        } else {
          throw new Error(response.error || 'Failed to join game');
        }
      } catch (error) {
        console.error('Failed to join game:', error);
        notify.error('Join Failed', error instanceof Error ? error.message : 'Unknown error');
      }
    },

    leaveGame: () => {
      const { currentGame } = get();
      
      if (currentGame) {
        // Emit leave game event via socket
        // socketService.leaveGame(currentGame.id);
      }

      set({
        currentGame: null,
        chess: null,
        isInGame: false,
        isSpectating: false,
        evaluation: null,
      });
    },

    makeMove: async (move: any) => {
      const { chess, currentGame } = get();
      
      if (!chess || !currentGame) {
        return false;
      }

      try {
        // Validate move with chess.js
        const result = chess.move(move);
        
        if (!result) {
          notify.error('Invalid Move', 'That move is not legal');
          return false;
        }

        // Create move object
        const moveObj: Move = {
          id: Math.random().toString(36).substr(2, 9),
          san: result.san,
          uci: `${result.from}${result.to}${result.promotion ? result.promotion : ''}`,
          fen: chess.fen(),
          timestamp: Date.now(),
          timeSpent: 0, // This should be calculated
          isCapture: !!result.captured,
          isCheck: chess.inCheck(),
          isCheckmate: chess.isCheckmate(),
          promotion: result.promotion,
        };

        // Send move to server
        const response = await gameService.makeMove(currentGame.id, moveObj);
        
        if (response.success) {
          // Update game state
          const updatedGame: Game = {
            ...currentGame,
            moves: [...currentGame.moves, moveObj],
            fen: chess.fen(),
            currentTurn: chess.turn() === 'w' ? 'white' : 'black',
          };

          set({
            currentGame: updatedGame,
          });

          // Analyze position after move
          get().analyzePosition();
          
          return true;
        } else {
          // Revert move if server rejects it
          chess.undo();
          notify.error('Move Rejected', response.error || 'Move was not accepted by server');
          return false;
        }
      } catch (error) {
        console.error('Move failed:', error);
        notify.error('Move Failed', error instanceof Error ? error.message : 'Unknown error');
        return false;
      }
    },

    setCurrentGame: (game: Game | null) => {
      if (game) {
        const chess = new Chess(game.fen);
        set({
          currentGame: game,
          chess,
          isInGame: true,
        });
      } else {
        set({
          currentGame: null,
          chess: null,
          isInGame: false,
          isSpectating: false,
        });
      }
    },

    updateGame: (game: Game) => {
      const chess = new Chess(game.fen);
      set({
        currentGame: game,
        chess,
      });
    },

    setEvaluation: (evaluation: EngineAnalysis | null) => {
      set({ evaluation });
    },

    analyzePosition: async (fen?: string) => {
      const { chess } = get();
      const position = fen || chess?.fen();
      
      if (!position) return;

      try {
        set({ isAnalyzing: true });
        
        const analysis = await engineService.analyzePosition(position, {
          depth: 15,
          multiPV: 3,
        });

        if (analysis.success && analysis.data) {
          set({ evaluation: analysis.data });
        }
      } catch (error) {
        console.error('Position analysis failed:', error);
      } finally {
        set({ isAnalyzing: false });
      }
    },

    getBestMove: async (fen?: string) => {
      const { chess } = get();
      const position = fen || chess?.fen();
      
      if (!position) return null;

      try {
        const response = await engineService.getBestMove(position, {
          depth: 12,
          skill: 20,
        });

        if (response.success && response.data) {
          return response.data.bestMove;
        }
        
        return null;
      } catch (error) {
        console.error('Get best move failed:', error);
        return null;
      }
    },

    setSelectedPersonality: (personality: AIPersonality | null) => {
      set({ selectedPersonality: personality });
    },

    createAIGame: async (personality: AIPersonality, timeControl: TimeControl) => {
      try {
        const response = await gameService.createAIGame({
          aiPersonality: personality.id,
          timeControl,
          rated: false, // AI games are typically unrated
        });

        if (response.success && response.data) {
          const game = response.data;
          const chess = new Chess(game.fen);
          
          set({
            currentGame: game,
            chess,
            isInGame: true,
            selectedPersonality: personality,
          });

          notify.success('AI Game Created', `Challenge accepted by ${personality.name}!`);
          return game;
        }
        
        throw new Error(response.error || 'Failed to create AI game');
      } catch (error) {
        console.error('Failed to create AI game:', error);
        notify.error('AI Game Failed', error instanceof Error ? error.message : 'Unknown error');
        return null;
      }
    },

    updateGameSettings: (settings: any) => {
      set((state) => ({
        gameSettings: { ...state.gameSettings, ...settings },
      }));
    },

    resignGame: async () => {
      const { currentGame } = get();
      
      if (!currentGame) return;

      try {
        const response = await gameService.resignGame(currentGame.id);
        
        if (response.success) {
          notify.info('Game Resigned', 'You have resigned the game');
          get().leaveGame();
        } else {
          throw new Error(response.error || 'Failed to resign');
        }
      } catch (error) {
        console.error('Resign failed:', error);
        notify.error('Resign Failed', error instanceof Error ? error.message : 'Unknown error');
      }
    },

    offerDraw: async () => {
      const { currentGame } = get();
      
      if (!currentGame) return;

      try {
        const response = await gameService.offerDraw(currentGame.id);
        
        if (response.success) {
          notify.success('Draw Offered', 'Draw offer sent to opponent');
        } else {
          throw new Error(response.error || 'Failed to offer draw');
        }
      } catch (error) {
        console.error('Draw offer failed:', error);
        notify.error('Draw Offer Failed', error instanceof Error ? error.message : 'Unknown error');
      }
    },

    setSpectating: (spectating: boolean) => {
      set({ isSpectating: spectating });
    },

    loadGameHistory: async () => {
      try {
        const response = await gameService.getUserGames();
        
        if (response.success && response.data) {
          set({ gameHistory: response.data });
        }
      } catch (error) {
        console.error('Failed to load game history:', error);
      }
    },

    resetGame: () => {
      set({
        currentGame: null,
        chess: null,
        isInGame: false,
        isSpectating: false,
        evaluation: null,
        selectedPersonality: null,
      });
    },
  }))
);

// Auto-analyze position when game state changes
useGameStore.subscribe(
  (state) => state.currentGame?.fen,
  (fen) => {
    if (fen) {
      // Debounce analysis to avoid too many requests
      const timeoutId = setTimeout(() => {
        useGameStore.getState().analyzePosition(fen);
      }, 1000);

      return () => clearTimeout(timeoutId);
    }
  }
);