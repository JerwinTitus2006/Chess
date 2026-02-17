// User and Authentication Types
export interface User {
  id: string;
  username: string;
  email: string;
  rating: number;
  avatar?: string;
  stats: UserStats;
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface UserStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  bestRating: number;
  currentStreak: number;
  longestStreak: number;
}

export interface UserPreferences {
  theme: ChessTheme;
  pieceSet: PieceSet;
  boardOrientation: 'white' | 'black';
  showCoordinates: boolean;
  highlightLastMove: boolean;
  showLegalMoves: boolean;
  autoQueen: boolean;
  soundEnabled: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Game Types
export interface Game {
  id: string;
  players: {
    white: Player;
    black: Player;
  };
  gameType: GameType;
  timeControl: TimeControl;
  startedAt: string;
  endedAt?: string;
  status: GameStatus;
  result?: GameResult;
  moves: Move[];
  currentTurn: 'white' | 'black';
  fen: string;
  pgn: string;
  evaluation?: number;
  opening?: Opening;
}

export interface Player {
  id: string;
  username: string;
  rating: number;
  avatar?: string;
  color: 'white' | 'black';
  timeRemaining?: number;
}

export interface Move {
  id: string;
  san: string;
  uci: string;
  fen: string;
  timestamp: number;
  timeSpent: number;
  evaluation?: number;
  classification?: MoveClassification;
  isCapture: boolean;
  isCheck: boolean;
  isCheckmate: boolean;
  promotion?: string;
}

export interface TimeControl {
  initial: number; // seconds
  increment: number; // seconds per move
  type: 'bullet' | 'blitz' | 'rapid' | 'classical' | 'correspondence';
}

export type GameType = 'casual' | 'rated' | 'tournament' | 'ai' | 'analysis';
export type GameStatus = 'waiting' | 'active' | 'finished' | 'aborted' | 'paused';
export type GameResult = 'white-wins' | 'black-wins' | 'draw' | 'aborted';

export type MoveClassification = 
  | 'brilliant' 
  | 'best' 
  | 'excellent' 
  | 'good' 
  | 'inaccuracy' 
  | 'mistake' 
  | 'blunder' 
  | 'missed-win';

// Engine Types
export interface EngineAnalysis {
  evaluation: number;
  bestMove: string;
  depth: number;
  nodes: number;
  time: number;
  pv: string[];
  classification: MoveClassification;
  centipawns: number;
}

export interface EngineConfig {
  depth: number;
  skill: number;
  contempt: number;
  randomness: number;
  threads: number;
  hash: number;
}

export interface AIPersonality {
  id: string;
  name: string;
  description: string;
  era: string;
  rating: number;
  style: string;
  config: EngineConfig;
  avatar: string;
  biography: string;
  achievements: string[];
}

// Tournament Types
export interface Tournament {
  id: string;
  name: string;
  description: string;
  format: TournamentFormat;
  timeControl: TimeControl;
  maxPlayers: number;
  currentPlayers: number;
  entryFee?: number;
  prizePool?: number;
  status: TournamentStatus;
  startDate: string;
  endDate?: string;
  rounds: TournamentRound[];
  participants: TournamentParticipant[];
  creator: User;
  rules: TournamentRules;
}

export interface TournamentParticipant {
  user: User;
  score: number;
  tiebreak: number[];
  ranking: number;
  status: 'active' | 'eliminated' | 'bye';
}

export interface TournamentRound {
  roundNumber: number;
  matches: TournamentMatch[];
  status: 'pending' | 'active' | 'completed';
  startTime: string;
  endTime?: string;
}

export interface TournamentMatch {
  id: string;
  white: TournamentParticipant;
  black: TournamentParticipant;
  game?: Game;
  result?: GameResult;
  status: 'pending' | 'active' | 'completed';
}

export interface TournamentRules {
  pairingSystem: 'swiss' | 'knockout' | 'round-robin';
  rounds: number;
  tiebreakRules: string[];
  allowByes: boolean;
  ratingSorted: boolean;
}

export type TournamentFormat = 'swiss' | 'knockout' | 'round-robin';
export type TournamentStatus = 'registration' | 'active' | 'completed' | 'cancelled';

// Theme and UI Types
export interface ChessTheme {
  id: string;
  name: string;
  lightSquare: string;
  darkSquare: string;
  highlightColor: string;
  lastMoveColor: string;
  checkColor: string;
  boardBorder: string;
  coordinates: string;
}

export interface PieceSet {
  id: string;
  name: string;
  path: string;
  style: 'classic' | 'modern' | 'fantasy' | 'minimalist';
}

export interface AppTheme {
  mode: 'light' | 'dark';
  chess: ChessTheme;
  pieces: PieceSet;
}

// Socket Types
export interface SocketEvents {
  // Game events
  'game:move': (data: { gameId: string; move: Move }) => void;
  'game:join': (data: { gameId: string; userId: string }) => void;
  'game:leave': (data: { gameId: string; userId: string }) => void;
  'game:end': (data: { gameId: string; result: GameResult }) => void;
  'game:draw-offer': (data: { gameId: string; from: string }) => void;
  'game:draw-response': (data: { gameId: string; accepted: boolean }) => void;
  'game:resign': (data: { gameId: string; userId: string }) => void;
  
  // Chat events
  'chat:message': (data: { gameId: string; message: ChatMessage }) => void;
  'chat:typing': (data: { gameId: string; userId: string; typing: boolean }) => void;
  
  // Matchmaking events
  'matchmaking:join': (data: { timeControl: TimeControl; rating: number }) => void;
  'matchmaking:leave': () => void;
  'matchmaking:found': (data: { gameId: string; opponent: Player }) => void;
  
  // Tournament events
  'tournament:join': (data: { tournamentId: string }) => void;
  'tournament:leave': (data: { tournamentId: string }) => void;
  'tournament:start': (data: { tournamentId: string }) => void;
  'tournament:round-start': (data: { tournamentId: string; round: number }) => void;
  'tournament:match-ready': (data: { matchId: string; gameId: string }) => void;
  
  // User events
  'user:online': (data: { userId: string }) => void;
  'user:offline': (data: { userId: string }) => void;
  'user:status-update': (data: { userId: string; status: UserStatus }) => void;
}

export interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  message: string;
  timestamp: number;
  type: 'message' | 'system' | 'notification';
}

export type UserStatus = 'online' | 'offline' | 'playing' | 'available' | 'busy';

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Opening Database Types
export interface Opening {
  id: string;
  name: string;
  eco: string;
  moves: string;
  fen: string;
  popularity: number;
  whiteWinRate: number;
  blackWinRate: number;
  drawRate: number;
}

// Analysis Types
export interface GameAnalysis {
  gameId: string;
  accuracy: {
    white: number;
    black: number;
  };
  moveTimes: number[];
  blunders: number;
  mistakes: number;
  inaccuracies: number;
  brilliantMoves: number;
  criticalMoments: CriticalMoment[];
  openingAccuracy: number;
  middlegameAccuracy: number;
  endgameAccuracy: number;
}

export interface CriticalMoment {
  moveNumber: number;
  evaluation: number;
  bestMove: string;
  playedMove: string;
  classification: MoveClassification;
  description: string;
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface CreateTournamentForm {
  name: string;
  description: string;
  format: TournamentFormat;
  maxPlayers: number;
  timeControl: TimeControl;
  startDate: string;
  entryFee?: number;
  prizePool?: number;
}

export interface GameSettingsForm {
  timeControl: TimeControl;
  color: 'white' | 'black' | 'random';
  rated: boolean;
  private: boolean;
}

// Store State Types
export interface GameStore {
  currentGame: Game | null;
  gameHistory: Game[];
  isInGame: boolean;
  isSpectating: boolean;
  gameSettings: GameSettingsForm;
  evaluation: EngineAnalysis | null;
  
  // Actions
  setCurrentGame: (game: Game | null) => void;
  makeMove: (move: Move) => void;
  updateGameSettings: (settings: Partial<GameSettingsForm>) => void;
  setEvaluation: (evaluation: EngineAnalysis | null) => void;
  resetGame: () => void;
}

export interface TournamentStore {
  tournaments: Tournament[];
  currentTournament: Tournament | null;
  userTournaments: Tournament[];
  isLoading: boolean;
  
  // Actions
  setTournaments: (tournaments: Tournament[]) => void;
  setCurrentTournament: (tournament: Tournament | null) => void;
  joinTournament: (tournamentId: string) => Promise<void>;
  leaveTournament: (tournamentId: string) => Promise<void>;
  createTournament: (tournament: CreateTournamentForm) => Promise<Tournament>;
}

export interface UIStore {
  theme: AppTheme;
  sidebarOpen: boolean;
  modalOpen: string | null;
  notifications: Notification[];
  isLoading: boolean;
  
  // Actions
  setTheme: (theme: Partial<AppTheme>) => void;
  setSidebarOpen: (open: boolean) => void;
  openModal: (modal: string) => void;
  closeModal: () => void;
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  setLoading: (loading: boolean) => void;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  actions?: NotificationAction[];
}

export interface NotificationAction {
  label: string;
  action: () => void;
}

// Component Props Types
export interface ChessBoardProps {
  game: Game;
  onMove: (move: Move) => void;
  orientation: 'white' | 'black';
  showCoordinates?: boolean;
  showLastMove?: boolean;
  showLegalMoves?: boolean;
  disabled?: boolean;
  evaluation?: EngineAnalysis;
}

export interface GameTimerProps {
  timeRemaining: number;
  isActive: boolean;
  color: 'white' | 'black';
  onTimeout: () => void;
}

export interface MoveListProps {
  moves: Move[];
  currentMoveIndex: number;
  onMoveClick: (index: number) => void;
}

export interface EvaluationBarProps {
  evaluation: number;
  height?: number;
}

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: DeepPartial<T[P]>;
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type NonNullable<T> = T extends null | undefined ? never : T;