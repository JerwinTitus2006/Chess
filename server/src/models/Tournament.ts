import mongoose, { Document, Schema } from 'mongoose';

// Tournament participant interface
interface ITournamentParticipant {
  player: mongoose.Types.ObjectId;
  joinedAt: Date;
  score?: number;
  ranking?: number;
  isActive: boolean;
}

// Tournament match interface
interface ITournamentMatch {
  whitePlayer: mongoose.Types.ObjectId;
  blackPlayer: mongoose.Types.ObjectId;
  gameId?: mongoose.Types.ObjectId;
  result?: '1-0' | '0-1' | '1/2-1/2';
  status: 'pending' | 'active' | 'completed' | 'forfeited';
  scheduledFor?: Date;
  completedAt?: Date;
  pgn?: string;
}

// Tournament round interface
interface ITournamentRound {
  roundNumber: number;
  matches: ITournamentMatch[];
  status: 'pending' | 'active' | 'completed';
  startedAt?: Date;
  completedAt?: Date;
}

// Tournament interface
export interface ITournament extends Document {
  name: string;
  description?: string;
  organizer: mongoose.Types.ObjectId;
  format: 'swiss' | 'roundrobin' | 'elimination' | 'arena';
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  
  // Timing
  startDate: Date;
  endDate?: Date;
  registrationDeadline?: Date;
  actualStartDate?: Date;
  actualEndDate?: Date;
  
  // Configuration
  maxParticipants: number;
  currentParticipants: number;
  minRating?: number;
  maxRating?: number;
  timeControl: {
    initial: number; // seconds
    increment: number; // seconds per move
    type: 'bullet' | 'blitz' | 'rapid' | 'classical';
  };
  
  // Entry and prizes
  entryFee: number;
  prizePool: number;
  prizeDistribution?: {
    position: number;
    amount: number;
    percentage?: number;
  }[];
  
  // Tournament structure
  participants: ITournamentParticipant[];
  rounds: ITournamentRound[];
  numberOfRounds?: number;
  
  // Settings
  isRated: boolean;
  isPublic: boolean;
  allowLateJoin: boolean;
  autoStart: boolean;
  
  // Statistics
  averageRating?: number;
  totalGames?: number;
  completedGames?: number;
  
  // Metadata
  tags?: string[];
  rules?: string;
  notes?: string;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

// Tournament participant schema
const participantSchema = new Schema<ITournamentParticipant>({
  player: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  score: {
    type: Number,
    default: 0
  },
  ranking: {
    type: Number
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

// Tournament match schema
const matchSchema = new Schema<ITournamentMatch>({
  whitePlayer: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  blackPlayer: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  gameId: {
    type: Schema.Types.ObjectId,
    ref: 'Game'
  },
  result: {
    type: String,
    enum: ['1-0', '0-1', '1/2-1/2']
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'completed', 'forfeited'],
    default: 'pending'
  },
  scheduledFor: Date,
  completedAt: Date,
  pgn: String
});

// Tournament round schema
const roundSchema = new Schema<ITournamentRound>({
  roundNumber: {
    type: Number,
    required: true,
    min: 1
  },
  matches: [matchSchema],
  status: {
    type: String,
    enum: ['pending', 'active', 'completed'],
    default: 'pending'
  },
  startedAt: Date,
  completedAt: Date
});

// Tournament schema
const tournamentSchema = new Schema<ITournament>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 1000
  },
  organizer: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  format: {
    type: String,
    enum: ['swiss', 'roundrobin', 'elimination', 'arena'],
    default: 'swiss'
  },
  status: {
    type: String,
    enum: ['upcoming', 'active', 'completed', 'cancelled'],
    default: 'upcoming'
  },
  
  // Timing
  startDate: {
    type: Date,
    required: true
  },
  endDate: Date,
  registrationDeadline: Date,
  actualStartDate: Date,
  actualEndDate: Date,
  
  // Configuration
  maxParticipants: {
    type: Number,
    required: true,
    min: 2,
    max: 1000
  },
  currentParticipants: {
    type: Number,
    default: 0
  },
  minRating: {
    type: Number,
    min: 0,
    max: 4000
  },
  maxRating: {
    type: Number,
    min: 0,
    max: 4000
  },
  timeControl: {
    initial: {
      type: Number,
      required: true,
      min: 30 // minimum 30 seconds
    },
    increment: {
      type: Number,
      default: 0,
      min: 0
    },
    type: {
      type: String,
      enum: ['bullet', 'blitz', 'rapid', 'classical'],
      required: true
    }
  },
  
  // Entry and prizes
  entryFee: {
    type: Number,
    default: 0,
    min: 0
  },
  prizePool: {
    type: Number,
    default: 0,
    min: 0
  },
  prizeDistribution: [{
    position: {
      type: Number,
      required: true,
      min: 1
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    percentage: {
      type: Number,
      min: 0,
      max: 100
    }
  }],
  
  // Tournament structure
  participants: [participantSchema],
  rounds: [roundSchema],
  numberOfRounds: {
    type: Number,
    min: 1
  },
  
  // Settings
  isRated: {
    type: Boolean,
    default: true
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  allowLateJoin: {
    type: Boolean,
    default: false
  },
  autoStart: {
    type: Boolean,
    default: false
  },
  
  // Statistics
  averageRating: Number,
  totalGames: {
    type: Number,
    default: 0
  },
  completedGames: {
    type: Number,
    default: 0
  },
  
  // Metadata
  tags: [String],
  rules: String,
  notes: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
tournamentSchema.index({ status: 1, startDate: 1 });
tournamentSchema.index({ organizer: 1 });
tournamentSchema.index({ 'participants.player': 1 });
tournamentSchema.index({ format: 1, isPublic: 1 });
tournamentSchema.index({ startDate: 1 });
tournamentSchema.index({ createdAt: -1 });

// Virtual for participant count
tournamentSchema.virtual('participantCount').get(function() {
  return this.participants.filter(p => p.isActive).length;
});

// Virtual for registration status
tournamentSchema.virtual('registrationOpen').get(function() {
  const now = new Date();
  const deadline = this.registrationDeadline || this.startDate;
  return this.status === 'upcoming' && 
         now < deadline && 
         this.participantCount < this.maxParticipants;
});

// Virtual for can start
tournamentSchema.virtual('canStart').get(function() {
  return this.status === 'upcoming' && 
         this.participantCount >= 2 &&
         new Date() >= this.startDate;
});

// Virtual for progress percentage
tournamentSchema.virtual('progressPercentage').get(function() {
  if (this.status === 'upcoming') return 0;
  if (this.status === 'completed') return 100;
  
  if (this.totalGames === 0) return 0;
  return Math.round((this.completedGames / this.totalGames) * 100);
});

// Pre-save middleware to update participant count
tournamentSchema.pre('save', function(next) {
  this.currentParticipants = this.participants.filter(p => p.isActive).length;
  next();
});

// Pre-save middleware to validate time control
tournamentSchema.pre('save', function(next) {
  const { initial, increment } = this.timeControl;
  
  // Validate time control type based on total time
  const estimatedGameTime = initial + (increment * 40); // Estimate 40 moves per game
  
  if (estimatedGameTime < 180 && this.timeControl.type !== 'bullet') {
    this.timeControl.type = 'bullet';
  } else if (estimatedGameTime < 600 && this.timeControl.type !== 'blitz') {
    this.timeControl.type = 'blitz';
  } else if (estimatedGameTime < 1800 && this.timeControl.type !== 'rapid') {
    this.timeControl.type = 'rapid';
  } else if (this.timeControl.type !== 'classical') {
    this.timeControl.type = 'classical';
  }
  
  next();
});

// Instance methods
tournamentSchema.methods.addParticipant = function(playerId: mongoose.Types.ObjectId) {
  // Check if already participating
  const existing = this.participants.find(p => p.player.equals(playerId) && p.isActive);
  if (existing) {
    throw new Error('Player already participating in tournament');
  }
  
  // Check capacity
  if (this.participantCount >= this.maxParticipants) {
    throw new Error('Tournament is full');
  }
  
  // Check registration deadline
  const deadline = this.registrationDeadline || this.startDate;
  if (new Date() > deadline) {
    throw new Error('Registration deadline has passed');
  }
  
  this.participants.push({
    player: playerId,
    joinedAt: new Date(),
    score: 0,
    isActive: true
  });
};

tournamentSchema.methods.removeParticipant = function(playerId: mongoose.Types.ObjectId) {
  const participant = this.participants.find(p => p.player.equals(playerId) && p.isActive);
  if (!participant) {
    throw new Error('Player not found in tournament');
  }
  
  if (this.status !== 'upcoming') {
    throw new Error('Cannot leave tournament after it has started');
  }
  
  participant.isActive = false;
};

tournamentSchema.methods.canPlayerJoin = function(playerId: mongoose.Types.ObjectId, playerRating: number) {
  // Check if already participating
  const existing = this.participants.find(p => p.player.equals(playerId) && p.isActive);
  if (existing) return { canJoin: false, reason: 'Already participating' };
  
  // Check capacity
  if (this.participantCount >= this.maxParticipants) {
    return { canJoin: false, reason: 'Tournament is full' };
  }
  
  // Check registration deadline
  const deadline = this.registrationDeadline || this.startDate;
  if (new Date() > deadline) {
    return { canJoin: false, reason: 'Registration deadline has passed' };
  }
  
  // Check rating restrictions
  if (this.minRating && playerRating < this.minRating) {
    return { canJoin: false, reason: `Rating too low (minimum: ${this.minRating})` };
  }
  
  if (this.maxRating && playerRating > this.maxRating) {
    return { canJoin: false, reason: `Rating too high (maximum: ${this.maxRating})` };
  }
  
  // Check status
  if (this.status !== 'upcoming') {
    return { canJoin: false, reason: 'Tournament is not accepting registrations' };
  }
  
  return { canJoin: true };
};

const Tournament = mongoose.model<ITournament>('Tournament', tournamentSchema);
export default Tournament;