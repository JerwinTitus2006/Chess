import jwt from 'jsonwebtoken';
import User from '@/models/User';
import Game from '@/models/Game';

class SocketManager {
  constructor(io) {
    this.io = io;
    this.connectedUsers = new Map(); // userId -> socketId
    this.userSockets = new Map(); // socketId -> userId
    this.gameRooms = new Map(); // gameId -> Set of socketIds
    this.setupEventHandlers();
  }

  setupEventHandlers() {
    this.io.use(this.authenticateSocket.bind(this));
    
    this.io.on('connection', (socket) => {
      console.log('User connected:', socket.userId, socket.id);
      
      // Store user connection
      this.connectedUsers.set(socket.userId, socket.id);
      this.userSockets.set(socket.id, socket.userId);
      
      // Update user online status
      this.updateUserOnlineStatus(socket.userId, true);
      
      // Join user to their personal room for private notifications
      socket.join(`user:${socket.userId}`);
      
      // Emit online status to friends/followers
      this.broadcastUserStatus(socket.userId, true);
      
      // Socket event handlers
      socket.on('join_game', (data) => this.handleJoinGame(socket, data));
      socket.on('leave_game', (data) => this.handleLeaveGame(socket, data));
      socket.on('make_move', (data) => this.handleMakeMove(socket, data));
      socket.on('offer_draw', (data) => this.handleOfferDraw(socket, data));
      socket.on('accept_draw', (data) => this.handleAcceptDraw(socket, data));
      socket.on('decline_draw', (data) => this.handleDeclineDraw(socket, data));
      socket.on('resign', (data) => this.handleResign(socket, data));
      socket.on('chat_message', (data) => this.handleChatMessage(socket, data));
      socket.on('challenge_user', (data) => this.handleChallengeUser(socket, data));
      socket.on('accept_challenge', (data) => this.handleAcceptChallenge(socket, data));
      socket.on('decline_challenge', (data) => this.handleDeclineChallenge(socket, data));
      socket.on('spectate_game', (data) => this.handleSpectateGame(socket, data));
      socket.on('stop_spectating', (data) => this.handleStopSpectating(socket, data));
      
      socket.on('disconnect', () => this.handleDisconnect(socket));
    });
  }

  async authenticateSocket(socket, next) {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return next(new Error('Authentication token required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  }

  async updateUserOnlineStatus(userId, isOnline) {
    try {
      await User.findByIdAndUpdate(userId, {
        isOnline,
        lastSeen: new Date()
      });
    } catch (error) {
      console.error('Error updating user online status:', error);
    }
  }

  async broadcastUserStatus(userId, isOnline) {
    try {
      // Get user's followers to notify them of status change
      const user = await User.findById(userId).populate('followers');
      
      user.followers.forEach(follower => {
        const followerSocketId = this.connectedUsers.get(follower._id.toString());
        if (followerSocketId) {
          this.io.to(followerSocketId).emit('user_status_change', {
            userId,
            username: user.username,
            isOnline
          });
        }
      });
    } catch (error) {
      console.error('Error broadcasting user status:', error);
    }
  }

  async handleJoinGame(socket, { gameId }) {
    try {
      const game = await Game.findById(gameId)
        .populate('whitePlayer', 'username rating avatar')
        .populate('blackPlayer', 'username rating avatar');

      if (!game) {
        socket.emit('error', { message: 'Game not found' });
        return;
      }

      // Check if user is a player in this game
      const isPlayer = game.whitePlayer._id.toString() === socket.userId || 
                       game.blackPlayer._id.toString() === socket.userId;

      if (!isPlayer && game.visibility === 'private') {
        socket.emit('error', { message: 'Access denied to private game' });
        return;
      }

      // Join game room
      socket.join(`game:${gameId}`);
      
      if (!this.gameRooms.has(gameId)) {
        this.gameRooms.set(gameId, new Set());
      }
      this.gameRooms.get(gameId).add(socket.id);

      // Send game state to user
      socket.emit('game_joined', {
        game,
        isPlayer,
        playerColor: isPlayer ? (game.whitePlayer._id.toString() === socket.userId ? 'white' : 'black') : null
      });

      // Notify other players/spectators
      socket.to(`game:${gameId}`).emit('user_joined_game', {
        userId: socket.userId,
        username: socket.user.username,
        isPlayer
      });
    } catch (error) {
      console.error('Join game error:', error);
      socket.emit('error', { message: 'Failed to join game' });
    }
  }

  handleLeaveGame(socket, { gameId }) {
    socket.leave(`game:${gameId}`);
    
    if (this.gameRooms.has(gameId)) {
      this.gameRooms.get(gameId).delete(socket.id);
      if (this.gameRooms.get(gameId).size === 0) {
        this.gameRooms.delete(gameId);
      }
    }

    socket.to(`game:${gameId}`).emit('user_left_game', {
      userId: socket.userId,
      username: socket.user.username
    });
  }

  async handleMakeMove(socket, { gameId, move, fen, pgn }) {
    try {
      const game = await Game.findById(gameId);

      if (!game) {
        socket.emit('error', { message: 'Game not found' });
        return;
      }

      // Verify it's the player's turn
      const isWhitePlayer = game.whitePlayer.toString() === socket.userId;
      const isBlackPlayer = game.blackPlayer.toString() === socket.userId;
      const isPlayerTurn = (game.currentTurn === 'white' && isWhitePlayer) || 
                          (game.currentTurn === 'black' && isBlackPlayer);

      if (!isPlayerTurn) {
        socket.emit('error', { message: 'Not your turn' });
        return;
      }

      // Update game state
      game.moves.push({
        move,
        player: socket.userId,
        timestamp: new Date()
      });
      game.currentPosition = fen;
      game.pgn = pgn;
      game.currentTurn = game.currentTurn === 'white' ? 'black' : 'white';
      game.updatedAt = new Date();

      await game.save();

      // Broadcast move to all game participants
      this.io.to(`game:${gameId}`).emit('move_made', {
        gameId,
        move,
        fen,
        pgn,
        currentTurn: game.currentTurn,
        moveNumber: game.moves.length,
        player: {
          id: socket.userId,
          username: socket.user.username
        }
      });
    } catch (error) {
      console.error('Make move error:', error);
      socket.emit('error', { message: 'Failed to make move' });
    }
  }

  async handleOfferDraw(socket, { gameId }) {
    try {
      const game = await Game.findById(gameId);

      if (!game) {
        socket.emit('error', { message: 'Game not found' });
        return;
      }

      const isPlayer = game.whitePlayer.toString() === socket.userId || 
                       game.blackPlayer.toString() === socket.userId;

      if (!isPlayer) {
        socket.emit('error', { message: 'Not a player in this game' });
        return;
      }

      // Add draw offer
      if (!game.drawOffers) {
        game.drawOffers = [];
      }
      
      game.drawOffers.push({
        offeredBy: socket.userId,
        timestamp: new Date()
      });

      await game.save();

      // Notify opponent
      socket.to(`game:${gameId}`).emit('draw_offered', {
        gameId,
        offeredBy: {
          id: socket.userId,
          username: socket.user.username
        }
      });

      socket.emit('draw_offer_sent', { gameId });
    } catch (error) {
      console.error('Offer draw error:', error);
      socket.emit('error', { message: 'Failed to offer draw' });
    }
  }

  async handleAcceptDraw(socket, { gameId }) {
    try {
      const game = await Game.findById(gameId);

      if (!game) {
        socket.emit('error', { message: 'Game not found' });
        return;
      }

      // Check if there's a pending draw offer from opponent
      const hasDrawOffer = game.drawOffers && game.drawOffers.some(offer => 
        offer.offeredBy.toString() !== socket.userId
      );

      if (!hasDrawOffer) {
        socket.emit('error', { message: 'No draw offer to accept' });
        return;
      }

      // Accept draw
      game.status = 'finished';
      game.result = '1/2-1/2';
      game.finishedAt = new Date();

      await game.save();

      // Notify all game participants
      this.io.to(`game:${gameId}`).emit('game_finished', {
        gameId,
        result: '1/2-1/2',
        reason: 'draw_accepted',
        finishedBy: {
          id: socket.userId,
          username: socket.user.username
        }
      });
    } catch (error) {
      console.error('Accept draw error:', error);
      socket.emit('error', { message: 'Failed to accept draw' });
    }
  }

  handleDeclineDraw(socket, { gameId }) {
    socket.to(`game:${gameId}`).emit('draw_declined', {
      gameId,
      declinedBy: {
        id: socket.userId,
        username: socket.user.username
      }
    });
  }

  async handleResign(socket, { gameId }) {
    try {
      const game = await Game.findById(gameId);

      if (!game) {
        socket.emit('error', { message: 'Game not found' });
        return;
      }

      const isWhitePlayer = game.whitePlayer.toString() === socket.userId;
      const isBlackPlayer = game.blackPlayer.toString() === socket.userId;

      if (!isWhitePlayer && !isBlackPlayer) {
        socket.emit('error', { message: 'Not a player in this game' });
        return;
      }

      // Set winner based on who resigned
      game.status = 'finished';
      game.result = isWhitePlayer ? '0-1' : '1-0';
      game.winner = isWhitePlayer ? game.blackPlayer : game.whitePlayer;
      game.finishedAt = new Date();

      await game.save();

      // Notify all game participants
      this.io.to(`game:${gameId}`).emit('game_finished', {
        gameId,
        result: game.result,
        reason: 'resignation',
        resignedBy: {
          id: socket.userId,
          username: socket.user.username
        },
        winner: game.winner
      });
    } catch (error) {
      console.error('Resign error:', error);
      socket.emit('error', { message: 'Failed to resign' });
    }
  }

  handleChatMessage(socket, { gameId, message }) {
    if (!message || message.trim().length === 0) {
      return;
    }

    const chatMessage = {
      id: Date.now(),
      gameId,
      user: {
        id: socket.userId,
        username: socket.user.username,
        avatar: socket.user.avatar
      },
      message: message.trim(),
      timestamp: new Date()
    };

    // Broadcast to game room
    this.io.to(`game:${gameId}`).emit('chat_message', chatMessage);
  }

  async handleChallengeUser(socket, { challengedUserId, timeControl, gameMode }) {
    try {
      const challengedUser = await User.findById(challengedUserId);
      
      if (!challengedUser) {
        socket.emit('error', { message: 'User not found' });
        return;
      }

      const challengedSocketId = this.connectedUsers.get(challengedUserId);
      
      if (!challengedSocketId) {
        socket.emit('error', { message: 'User is offline' });
        return;
      }

      const challenge = {
        id: Date.now(),
        challenger: {
          id: socket.userId,
          username: socket.user.username,
          rating: socket.user.rating,
          avatar: socket.user.avatar
        },
        timeControl,
        gameMode,
        timestamp: new Date()
      };

      // Send challenge to target user
      this.io.to(challengedSocketId).emit('challenge_received', challenge);
      socket.emit('challenge_sent', { challengedUser: challengedUser.username });
    } catch (error) {
      console.error('Challenge user error:', error);
      socket.emit('error', { message: 'Failed to send challenge' });
    }
  }

  async handleAcceptChallenge(socket, { challengeId, challengerId }) {
    try {
      const challengerSocketId = this.connectedUsers.get(challengerId);
      
      if (!challengerSocketId) {
        socket.emit('error', { message: 'Challenger is no longer online' });
        return;
      }

      // Create new game
      const gameData = {
        whitePlayer: challengerId,
        blackPlayer: socket.userId,
        timeControl: { initial: 600, increment: 0 }, // Default values
        gameMode: 'classical',
        status: 'active',
        startedAt: new Date()
      };

      const game = new Game(gameData);
      await game.save();

      await game.populate('whitePlayer', 'username rating avatar');
      await game.populate('blackPlayer', 'username rating avatar');

      // Notify both players
      this.io.to(challengerSocketId).emit('challenge_accepted', {
        gameId: game._id,
        game
      });

      socket.emit('challenge_accepted', {
        gameId: game._id,
        game
      });
    } catch (error) {
      console.error('Accept challenge error:', error);
      socket.emit('error', { message: 'Failed to accept challenge' });
    }
  }

  handleDeclineChallenge(socket, { challengeId, challengerId }) {
    const challengerSocketId = this.connectedUsers.get(challengerId);
    
    if (challengerSocketId) {
      this.io.to(challengerSocketId).emit('challenge_declined', {
        challengeId,
        declinedBy: {
          id: socket.userId,
          username: socket.user.username
        }
      });
    }
  }

  handleSpectateGame(socket, { gameId }) {
    socket.join(`game:${gameId}`);
    
    if (!this.gameRooms.has(gameId)) {
      this.gameRooms.set(gameId, new Set());
    }
    this.gameRooms.get(gameId).add(socket.id);

    socket.to(`game:${gameId}`).emit('spectator_joined', {
      userId: socket.userId,
      username: socket.user.username
    });
  }

  handleStopSpectating(socket, { gameId }) {
    socket.leave(`game:${gameId}`);
    
    if (this.gameRooms.has(gameId)) {
      this.gameRooms.get(gameId).delete(socket.id);
      if (this.gameRooms.get(gameId).size === 0) {
        this.gameRooms.delete(gameId);
      }
    }

    socket.to(`game:${gameId}`).emit('spectator_left', {
      userId: socket.userId,
      username: socket.user.username
    });
  }

  handleDisconnect(socket) {
    console.log('User disconnected:', socket.userId, socket.id);
    
    // Clean up user connections
    this.connectedUsers.delete(socket.userId);
    this.userSockets.delete(socket.id);
    
    // Clean up game rooms
    this.gameRooms.forEach((sockets, gameId) => {
      if (sockets.has(socket.id)) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          this.gameRooms.delete(gameId);
        }
      }
    });
    
    // Update user offline status after a delay (in case of reconnection)
    setTimeout(() => {
      if (!this.connectedUsers.has(socket.userId)) {
        this.updateUserOnlineStatus(socket.userId, false);
        this.broadcastUserStatus(socket.userId, false);
      }
    }, 30000); // 30 second delay
  }

  // Utility methods
  getUserSocketId(userId) {
    return this.connectedUsers.get(userId);
  }

  isUserOnline(userId) {
    return this.connectedUsers.has(userId);
  }

  getGameSpectators(gameId) {
    return this.gameRooms.get(gameId) || new Set();
  }
}

export const initializeSocketHandlers = (io: any) => {
  return new SocketManager(io);
};

export default SocketManager;

export default SocketManager;