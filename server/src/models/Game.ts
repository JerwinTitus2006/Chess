import mongoose, { Document, Schema } from 'mongoose';
import { Chess } from 'chess.js';

// Time control interface
interface ITimeControl {
  initial: number; // seconds
  increment: number; // seconds per move
  type: 'bullet' | 'blitz' | 'rapid' | 'classical' | 'correspondence';
}

// Player interface
interface IPlayer {
  user: mongoose.Types.ObjectId;
  color: 'white' | 'black';
  timeRemaining: number;
  rating: number;
}

// Move interface
interface IMove {
  san: string;
  uci: string;
  fen: string;
  timestamp: number;
  timeSpent: number;
  evaluation?: number;
  classification?: 'brilliant' | 'best' | 'excellent' | 'good' | 'inaccuracy' | 'mistake' | 'blunder' | 'missed-win';
  isCapture: boolean;
  isCheck: boolean;
  isCheckmate: boolean;
  promotion?: string;
}

// Opening interface
interface IOpening {
  name: string;
  eco: string;
  moves: string;
}

// Game document interface
export interface IGame extends Document {
  players: {
    white: IPlayer;
    black: IPlayer;
  };
  gameType: 'casual' | 'rated' | 'tournament' | 'ai' | 'analysis';
  timeControl: ITimeControl;
  startedAt: Date;
  endedAt?: Date;
  status: 'waiting' | 'active' | 'finished' | 'aborted' | 'paused';
  result?: 'white-wins' | 'black-wins' | 'draw' | 'aborted';
  moves: IMove[];
  currentTurn: 'white' | 'black';
  fen: string;
  pgn: string;
  evaluation?: number;
  opening?: IOpening;
  drawOffers: mongoose.Types.ObjectId[];
  spectators: mongoose.Types.ObjectId[];
  tournament?: mongoose.Types.ObjectId;
  aiPersonality?: string;
  
  // Methods
  makeMove(move: IMove): Promise<boolean>;
  isPlayerTurn(userId: string): boolean;
  getPlayerColor(userId: string): 'white' | 'black' | null;
  updatePGN(): void;
  endGame(result: string, winner?: string): void;
}

// Time control schema
const timeControlSchema = new Schema<ITimeControl>({
  initial: { type: Number, required: true, min: 30 },
  increment: { type: Number, required: true, min: 0 },
  type: { 
    type: String, 
    required: true, 
    enum: ['bullet', 'blitz', 'rapid', 'classical', 'correspondence'] 
  },
}, { _id: false });

// Player schema
const playerSchema = new Schema<IPlayer>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  color: { type: String, enum: ['white', 'black'], required: true },
  timeRemaining: { type: Number, required: true },
  rating: { type: Number, required: true, min: 600, max: 3000 },
}, { _id: false });

// Move schema
const moveSchema = new Schema<IMove>({
  san: { type: String, required: true },
  uci: { type: String, required: true },
  fen: { type: String, required: true },
  timestamp: { type: Number, required: true },
  timeSpent: { type: Number, required: true, min: 0 },
  evaluation: { type: Number },
  classification: { 
    type: String, 
    enum: ['brilliant', 'best', 'excellent', 'good', 'inaccuracy', 'mistake', 'blunder', 'missed-win'] 
  },
  isCapture: { type: Boolean, default: false },
  isCheck: { type: Boolean, default: false },
  isCheckmate: { type: Boolean, default: false },
  promotion: { type: String, enum: ['q', 'r', 'b', 'n'] },
}, { _id: false });

// Opening schema
const openingSchema = new Schema<IOpening>({
  name: { type: String, required: true },
  eco: { type: String, required: true },
  moves: { type: String, required: true },
}, { _id: false });

// Main game schema
const gameSchema = new Schema<IGame>({
  players: {
    white: { type: playerSchema, required: true },
    black: { type: playerSchema, required: true },
  },
  
  gameType: {
    type: String,
    required: true,
    enum: ['casual', 'rated', 'tournament', 'ai', 'analysis'],
    default: 'casual',
  },
  
  timeControl: {
    type: timeControlSchema,
    required: true,
  },
  
  startedAt: {
    type: Date,
    default: Date.now,
  },
  
  endedAt: {
    type: Date,
  },
  
  status: {
    type: String,
    required: true,
    enum: ['waiting', 'active', 'finished', 'aborted', 'paused'],
    default: 'waiting',
  },
  
  result: {
    type: String,
    enum: ['white-wins', 'black-wins', 'draw', 'aborted'],
  },
  
  moves: [moveSchema],
  
  currentTurn: {
    type: String,
    enum: ['white', 'black'],
    default: 'white',
  },
  
  fen: {
    type: String,
    default: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  },
  
  pgn: {
    type: String,
    default: '',
  },
  
  evaluation: {
    type: Number,
  },
  
  opening: {
    type: openingSchema,
  },
  
  drawOffers: [{
    type: Schema.Types.ObjectId,
    ref: 'User',
  }],
  
  spectators: [{
    type: Schema.Types.ObjectId,
    ref: 'User',
  }],
  
  tournament: {
    type: Schema.Types.ObjectId,
    ref: 'Tournament',
  },
  
  aiPersonality: {
    type: String,
  },
}, {
  timestamps: true,
});

// Indexes for performance
gameSchema.index({ 'players.white.user': 1, 'players.black.user': 1 });
gameSchema.index({ status: 1 });
gameSchema.index({ gameType: 1 });
gameSchema.index({ startedAt: -1 });
gameSchema.index({ tournament: 1 });

// Method to make a move
gameSchema.methods.makeMove = async function(move: IMove): Promise<boolean> {
  try {
    const chess = new Chess(this.fen);
    
    // Validate move
    const validMove = chess.move({
      from: move.uci.substring(0, 2),
      to: move.uci.substring(2, 4),
      promotion: move.promotion,
    });
    
    if (!validMove) {
      return false;
    }
    
    // Add move to game
    this.moves.push(move);
    this.fen = chess.fen();
    this.currentTurn = chess.turn() === 'w' ? 'white' : 'black';
    
    // Check for game end
    if (chess.isCheckmate()) {
      this.endGame('checkmate', this.currentTurn === 'white' ? 'black' : 'white');
    } else if (chess.isDraw()) {
      this.endGame('draw');
    }
    
    // Update PGN
    this.updatePGN();
    
    return true;
  } catch (error) {
    return false;
  }
};

// Method to check if it's player's turn
gameSchema.methods.isPlayerTurn = function(userId: string): boolean {
  const playerColor = this.getPlayerColor(userId);
  return playerColor === this.currentTurn;
};

// Method to get player color
gameSchema.methods.getPlayerColor = function(userId: string): 'white' | 'black' | null {
  if (this.players.white.user.toString() === userId) return 'white';
  if (this.players.black.user.toString() === userId) return 'black';
  return null;
};

// Method to update PGN
gameSchema.methods.updatePGN = function(): void {
  const chess = new Chess();
  let pgn = '';
  
  this.moves.forEach((move, index) => {
    if (index % 2 === 0) {
      pgn += `${Math.floor(index / 2) + 1}. `;
    }
    pgn += `${move.san} `;
  });
  
  this.pgn = pgn.trim();
};

// Method to end game
gameSchema.methods.endGame = function(result: string, winner?: string): void {
  this.status = 'finished';
  this.endedAt = new Date();
  
  if (result === 'checkmate' && winner) {
    this.result = winner === 'white' ? 'white-wins' : 'black-wins';
  } else if (result === 'draw') {
    this.result = 'draw';
  } else if (result === 'resignation' && winner) {
    this.result = winner === 'white' ? 'white-wins' : 'black-wins';
  } else {
    this.result = 'aborted';
  }
};

const Game = mongoose.model<IGame>('Game', gameSchema);
export default Game;