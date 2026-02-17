import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

// User statistics interface
interface IUserStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  bestRating: number;
  currentStreak: number;
  longestStreak: number;
}

// User preferences interface
interface IUserPreferences {
  theme: string;
  pieceSet: string;
  boardOrientation: 'white' | 'black';
  showCoordinates: boolean;
  highlightLastMove: boolean;
  showLegalMoves: boolean;
  autoQueen: boolean;
  soundEnabled: boolean;
}

// User document interface
export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  rating: number;
  avatar?: string;
  stats: IUserStats;
  preferences: IUserPreferences;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  lastLogin?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
  updateRating(newRating: number): void;
  updateStats(result: 'win' | 'loss' | 'draw'): void;
}

// User stats schema
const userStatsSchema = new Schema<IUserStats>({
  gamesPlayed: { type: Number, default: 0 },
  wins: { type: Number, default: 0 },
  losses: { type: Number, default: 0 },
  draws: { type: Number, default: 0 },
  winRate: { type: Number, default: 0 },
  bestRating: { type: Number, default: 1200 },
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
}, { _id: false });

// User preferences schema
const userPreferencesSchema = new Schema<IUserPreferences>({
  theme: { type: String, default: 'classic' },
  pieceSet: { type: String, default: 'classic' },
  boardOrientation: { type: String, enum: ['white', 'black'], default: 'white' },
  showCoordinates: { type: Boolean, default: true },
  highlightLastMove: { type: Boolean, default: true },
  showLegalMoves: { type: Boolean, default: true },
  autoQueen: { type: Boolean, default: false },
  soundEnabled: { type: Boolean, default: true },
}, { _id: false });

// Main user schema
const userSchema = new Schema<IUser>({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
    maxlength: [20, 'Username cannot exceed 20 characters'],
    match: [/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, hyphens, and underscores'],
  },
  
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address'],
  },
  
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long'],
    select: false, // Don't include password in queries by default
  },
  
  rating: {
    type: Number,
    default: 1200,
    min: [600, 'Rating cannot be below 600'],
    max: [3000, 'Rating cannot exceed 3000'],
  },
  
  avatar: {
    type: String,
    default: null,
  },
  
  stats: {
    type: userStatsSchema,
    default: () => ({}),
  },
  
  preferences: {
    type: userPreferencesSchema,
    default: () => ({}),
  },
  
  isEmailVerified: {
    type: Boolean,
    default: false,
  },
  
  emailVerificationToken: {
    type: String,
    select: false,
  },
  
  passwordResetToken: {
    type: String,
    select: false,
  },
  
  passwordResetExpires: {
    type: Date,
    select: false,
  },
  
  lastLogin: {
    type: Date,
    default: null,
  },
  
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.password;
      delete ret.emailVerificationToken;
      delete ret.passwordResetToken;
      delete ret.passwordResetExpires;
      delete ret.__v;
      return ret;
    },
  },
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ rating: -1 });
userSchema.index({ 'stats.gamesPlayed': -1 });
userSchema.index({ createdAt: -1 });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
    this.password = await bcrypt.hash(this.password, saltRounds);
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// Method to update rating
userSchema.methods.updateRating = function(newRating: number): void {
  if (newRating > this.stats.bestRating) {
    this.stats.bestRating = newRating;
  }
  this.rating = newRating;
};

// Method to update stats after a game
userSchema.methods.updateStats = function(result: 'win' | 'loss' | 'draw'): void {
  this.stats.gamesPlayed += 1;
  
  switch (result) {
    case 'win':
      this.stats.wins += 1;
      this.stats.currentStreak = this.stats.currentStreak >= 0 ? this.stats.currentStreak + 1 : 1;
      break;
    case 'loss':
      this.stats.losses += 1;
      this.stats.currentStreak = this.stats.currentStreak <= 0 ? this.stats.currentStreak - 1 : -1;
      break;
    case 'draw':
      this.stats.draws += 1;
      this.stats.currentStreak = 0;
      break;
  }
  
  // Update longest streak
  if (Math.abs(this.stats.currentStreak) > this.stats.longestStreak) {
    this.stats.longestStreak = Math.abs(this.stats.currentStreak);
  }
  
  // Calculate win rate
  this.stats.winRate = this.stats.gamesPlayed > 0 
    ? (this.stats.wins / this.stats.gamesPlayed) * 100 
    : 0;
};

const User = mongoose.model<IUser>('User', userSchema);
export default User;