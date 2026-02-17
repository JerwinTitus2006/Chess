import { create } from 'zustand';
import { Socket, io } from 'socket.io-client';
import { SocketEvents, Game, Move, Tournament, ChatMessage, User } from '@/types';
import { useAuthStore } from './authStore';
import { notify } from './uiStore';

interface SocketStore {
  // State
  socket: Socket | null;
  isConnected: boolean;
  connectionError: string | null;
  onlineUsers: User[];
  
  // Actions
  connect: () => void;
  disconnect: () => void;
  emit: <K extends keyof SocketEvents>(event: K, data: Parameters<SocketEvents[K]>[0]) => void;
  on: <K extends keyof SocketEvents>(event: K, callback: SocketEvents[K]) => void;
  off: <K extends keyof SocketEvents>(event: K, callback?: SocketEvents[K]) => void;
  
  // Game actions
  joinGame: (gameId: string) => void;
  leaveGame: (gameId: string) => void;
  makeMove: (gameId: string, move: Move) => void;
  offerDraw: (gameId: string) => void;
  respondToDraw: (gameId: string, accepted: boolean) => void;
  resign: (gameId: string) => void;
  
  // Chat actions
  sendMessage: (gameId: string, message: string) => void;
  setTyping: (gameId: string, typing: boolean) => void;
  
  // Matchmaking actions
  joinMatchmaking: (timeControl: any, rating: number) => void;
  leaveMatchmaking: () => void;
  
  // Tournament actions
  joinTournament: (tournamentId: string) => void;
  leaveTournament: (tournamentId: string) => void;
}

export const useSocketStore = create<SocketStore>((set, get) => ({
  // Initial state
  socket: null,
  isConnected: false,
  connectionError: null,
  onlineUsers: [],

  // Actions
  connect: () => {
    const { socket } = get();
    const { token, user } = useAuthStore.getState();

    if (socket?.connected || !token || !user) {
      return;
    }

    const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
      auth: {
        token,
      },
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true,
    });

    // Connection events
    newSocket.on('connect', () => {
      console.log('Socket connected');
      set({ 
        socket: newSocket, 
        isConnected: true, 
        connectionError: null 
      });
      notify.success('Connected', 'You are now online');
    });

    newSocket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      set({ 
        isConnected: false,
        connectionError: reason === 'io server disconnect' ? 'Server disconnected' : null
      });
      
      if (reason === 'io server disconnect') {
        notify.warning('Disconnected', 'Connection lost. Attempting to reconnect...');
      }
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      set({ 
        connectionError: error.message,
        isConnected: false 
      });
      notify.error('Connection Error', 'Failed to connect to server');
    });

    newSocket.on('reconnect', (attemptNumber) => {
      console.log('Socket reconnected after', attemptNumber, 'attempts');
      set({ 
        isConnected: true, 
        connectionError: null 
      });
      notify.success('Reconnected', 'Connection restored');
    });

    // User events
    newSocket.on('user:online', (data: { userId: string; user: User }) => {
      set((state) => ({
        onlineUsers: [...state.onlineUsers.filter(u => u.id !== data.userId), data.user],
      }));
    });

    newSocket.on('user:offline', (data: { userId: string }) => {
      set((state) => ({
        onlineUsers: state.onlineUsers.filter(u => u.id !== data.userId),
      }));
    });

    // Game events
    newSocket.on('game:move', (data: { gameId: string; move: Move; game: Game }) => {
      // Handle move updates in game store
      console.log('Received move:', data);
    });

    newSocket.on('game:end', (data: { gameId: string; result: any; game: Game }) => {
      notify.info('Game Ended', `Game finished: ${data.result}`);
    });

    newSocket.on('game:draw-offer', (data: { gameId: string; from: string }) => {
      notify.info('Draw Offer', 'Your opponent has offered a draw');
    });

    newSocket.on('game:draw-response', (data: { gameId: string; accepted: boolean }) => {
      if (data.accepted) {
        notify.success('Draw Accepted', 'The game ended in a draw');
      } else {
        notify.info('Draw Declined', 'Your draw offer was declined');
      }
    });

    // Chat events
    newSocket.on('chat:message', (data: { gameId: string; message: ChatMessage }) => {
      console.log('Received chat message:', data);
    });

    // Matchmaking events
    newSocket.on('matchmaking:found', (data: { gameId: string; opponent: any }) => {
      notify.success('Match Found!', `Playing against ${data.opponent.username}`);
    });

    // Tournament events
    newSocket.on('tournament:start', (data: { tournamentId: string }) => {
      notify.info('Tournament Started', 'The tournament has begun!');
    });

    newSocket.on('tournament:round-start', (data: { tournamentId: string; round: number }) => {
      notify.info('New Round', `Round ${data.round} has started`);
    });

    newSocket.on('tournament:match-ready', (data: { matchId: string; gameId: string }) => {
      notify.info('Match Ready', 'Your tournament match is ready to start');
    });

    // Error handling
    newSocket.on('error', (error: { message: string; code?: string }) => {
      console.error('Socket error:', error);
      notify.error('Error', error.message);
    });

    set({ socket: newSocket });
  },

  disconnect: () => {
    const { socket } = get();
    
    if (socket) {
      socket.disconnect();
      set({ 
        socket: null, 
        isConnected: false, 
        connectionError: null,
        onlineUsers: []
      });
    }
  },

  emit: (event, data) => {
    const { socket, isConnected } = get();
    
    if (socket && isConnected) {
      socket.emit(event, data);
    } else {
      console.warn('Cannot emit event: socket not connected');
    }
  },

  on: (event, callback) => {
    const { socket } = get();
    
    if (socket) {
      socket.on(event, callback);
    }
  },

  off: (event, callback) => {
    const { socket } = get();
    
    if (socket) {
      if (callback) {
        socket.off(event, callback);
      } else {
        socket.off(event);
      }
    }
  },

  // Game actions
  joinGame: (gameId: string) => {
    const { emit } = get();
    emit('game:join', { gameId, userId: useAuthStore.getState().user?.id });
  },

  leaveGame: (gameId: string) => {
    const { emit } = get();
    emit('game:leave', { gameId, userId: useAuthStore.getState().user?.id });
  },

  makeMove: (gameId: string, move: Move) => {
    const { emit } = get();
    emit('game:move', { gameId, move });
  },

  offerDraw: (gameId: string) => {
    const { emit } = get();
    emit('game:draw-offer', { gameId, from: useAuthStore.getState().user?.id });
  },

  respondToDraw: (gameId: string, accepted: boolean) => {
    const { emit } = get();
    emit('game:draw-response', { gameId, accepted });
  },

  resign: (gameId: string) => {
    const { emit } = get();
    emit('game:resign', { gameId, userId: useAuthStore.getState().user?.id });
  },

  // Chat actions
  sendMessage: (gameId: string, message: string) => {
    const { emit } = get();
    const { user } = useAuthStore.getState();
    
    if (!user) return;

    const chatMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      username: user.username,
      message,
      timestamp: Date.now(),
      type: 'message',
    };

    emit('chat:message', { gameId, message: chatMessage });
  },

  setTyping: (gameId: string, typing: boolean) => {
    const { emit } = get();
    emit('chat:typing', { gameId, userId: useAuthStore.getState().user?.id, typing });
  },

  // Matchmaking actions
  joinMatchmaking: (timeControl: any, rating: number) => {
    const { emit } = get();
    emit('matchmaking:join', { timeControl, rating });
    notify.info('Searching...', 'Looking for an opponent');
  },

  leaveMatchmaking: () => {
    const { emit } = get();
    emit('matchmaking:leave', {});
    notify.info('Search Cancelled', 'Stopped looking for opponents');
  },

  // Tournament actions
  joinTournament: (tournamentId: string) => {
    const { emit } = get();
    emit('tournament:join', { tournamentId });
  },

  leaveTournament: (tournamentId: string) => {
    const { emit } = get();
    emit('tournament:leave', { tournamentId });
  },
}));

// Auto-reconnection logic
let reconnectAttempts = 0;
const maxReconnectAttempts = 5;

useSocketStore.subscribe(
  (state) => state.isConnected,
  (isConnected) => {
    if (!isConnected && useAuthStore.getState().isAuthenticated) {
      // Attempt to reconnect with exponential backoff
      const reconnectDelay = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
      
      setTimeout(() => {
        if (reconnectAttempts < maxReconnectAttempts) {
          console.log(`Attempting to reconnect... (attempt ${reconnectAttempts + 1})`);
          useSocketStore.getState().connect();
          reconnectAttempts++;
        }
      }, reconnectDelay);
    } else if (isConnected) {
      // Reset reconnect attempts on successful connection
      reconnectAttempts = 0;
    }
  }
);