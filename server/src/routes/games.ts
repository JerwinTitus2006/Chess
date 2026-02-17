import { Router } from 'express';
import Game from '@/models/Game';
import User from '@/models/User';
import { auth } from '@/middleware/auth';

const router = Router();

// Get user's games
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const query = {
      $or: [
        { whitePlayer: req.user.userId },
        { blackPlayer: req.user.userId }
      ]
    };
    
    if (status) {
      query.status = status;
    }

    const games = await Game.find(query)
      .populate('whitePlayer', 'username rating avatar')
      .populate('blackPlayer', 'username rating avatar')
      .sort({ updatedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Game.countDocuments(query);

    res.json({
      games,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    console.error('Get games error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get specific game
router.get('/:gameId', auth, async (req, res) => {
  try {
    const game = await Game.findById(req.params.gameId)
      .populate('whitePlayer', 'username rating avatar')
      .populate('blackPlayer', 'username rating avatar');

    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    // Check if user is part of this game or game is public
    const isPlayer = game.whitePlayer._id.equals(req.user.userId) || 
                     game.blackPlayer._id.equals(req.user.userId);
    
    if (!isPlayer && game.visibility === 'private') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(game);
  } catch (error) {
    console.error('Get game error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new game
router.post('/', auth, async (req, res) => {
  try {
    const { 
      timeControl, 
      gameMode = 'classical', 
      visibility = 'public',
      opponentId 
    } = req.body;

    // Validate time control
    if (!timeControl || !timeControl.initial) {
      return res.status(400).json({ message: 'Time control is required' });
    }

    const gameData = {
      whitePlayer: req.user.userId,
      timeControl,
      gameMode,
      visibility,
      status: 'waiting'
    };

    // If opponent specified, set black player
    if (opponentId) {
      const opponent = await User.findById(opponentId);
      if (!opponent) {
        return res.status(404).json({ message: 'Opponent not found' });
      }
      gameData.blackPlayer = opponentId;
      gameData.status = 'active';
    }

    const game = new Game(gameData);
    await game.save();

    await game.populate('whitePlayer', 'username rating avatar');
    if (game.blackPlayer) {
      await game.populate('blackPlayer', 'username rating avatar');
    }

    res.status(201).json(game);
  } catch (error) {
    console.error('Create game error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Join game
router.post('/:gameId/join', auth, async (req, res) => {
  try {
    const game = await Game.findById(req.params.gameId);

    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    if (game.status !== 'waiting') {
      return res.status(400).json({ message: 'Game is not available to join' });
    }

    if (game.whitePlayer.equals(req.user.userId)) {
      return res.status(400).json({ message: 'Cannot join your own game' });
    }

    if (game.blackPlayer) {
      return res.status(400).json({ message: 'Game is already full' });
    }

    game.blackPlayer = req.user.userId;
    game.status = 'active';
    game.startedAt = new Date();
    
    await game.save();
    await game.populate('whitePlayer', 'username rating avatar');
    await game.populate('blackPlayer', 'username rating avatar');

    res.json(game);
  } catch (error) {
    console.error('Join game error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Make move
router.post('/:gameId/move', auth, async (req, res) => {
  try {
    const { move, fen, pgn } = req.body;
    const game = await Game.findById(req.params.gameId);

    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    if (game.status !== 'active') {
      return res.status(400).json({ message: 'Game is not active' });
    }

    const isWhitePlayer = game.whitePlayer.equals(req.user.userId);
    const isBlackPlayer = game.blackPlayer.equals(req.user.userId);

    if (!isWhitePlayer && !isBlackPlayer) {
      return res.status(403).json({ message: 'Not a player in this game' });
    }

    // Check if it's the player's turn
    const isWhiteTurn = game.currentTurn === 'white';
    if ((isWhiteTurn && !isWhitePlayer) || (!isWhiteTurn && !isBlackPlayer)) {
      return res.status(400).json({ message: 'Not your turn' });
    }

    // Update game state
    game.moves.push({
      move,
      player: req.user.userId,
      timestamp: new Date()
    });
    
    game.currentPosition = fen;
    game.pgn = pgn;
    game.currentTurn = isWhiteTurn ? 'black' : 'white';
    game.updatedAt = new Date();

    await game.save();

    res.json({
      success: true,
      game: {
        id: game._id,
        currentPosition: game.currentPosition,
        currentTurn: game.currentTurn,
        moves: game.moves
      }
    });
  } catch (error) {
    console.error('Make move error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Resign game
router.post('/:gameId/resign', auth, async (req, res) => {
  try {
    const game = await Game.findById(req.params.gameId);

    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    if (game.status !== 'active') {
      return res.status(400).json({ message: 'Game is not active' });
    }

    const isWhitePlayer = game.whitePlayer.equals(req.user.userId);
    const isBlackPlayer = game.blackPlayer.equals(req.user.userId);

    if (!isWhitePlayer && !isBlackPlayer) {
      return res.status(403).json({ message: 'Not a player in this game' });
    }

    // Set winner based on who resigned
    game.status = 'finished';
    game.result = isWhitePlayer ? '0-1' : '1-0';
    game.winner = isWhitePlayer ? game.blackPlayer : game.whitePlayer;
    game.finishedAt = new Date();

    await game.save();

    res.json({
      success: true,
      message: 'Game resigned',
      result: game.result
    });
  } catch (error) {
    console.error('Resign game error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Offer draw
router.post('/:gameId/draw', auth, async (req, res) => {
  try {
    const game = await Game.findById(req.params.gameId);

    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    if (game.status !== 'active') {
      return res.status(400).json({ message: 'Game is not active' });
    }

    const isWhitePlayer = game.whitePlayer.equals(req.user.userId);
    const isBlackPlayer = game.blackPlayer.equals(req.user.userId);

    if (!isWhitePlayer && !isBlackPlayer) {
      return res.status(403).json({ message: 'Not a player in this game' });
    }

    // Add draw offer to game
    if (!game.drawOffers) {
      game.drawOffers = [];
    }

    game.drawOffers.push({
      offeredBy: req.user.userId,
      timestamp: new Date()
    });

    await game.save();

    res.json({
      success: true,
      message: 'Draw offer sent'
    });
  } catch (error) {
    console.error('Draw offer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Accept draw
router.post('/:gameId/accept-draw', auth, async (req, res) => {
  try {
    const game = await Game.findById(req.params.gameId);

    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    if (game.status !== 'active') {
      return res.status(400).json({ message: 'Game is not active' });
    }

    const isWhitePlayer = game.whitePlayer.equals(req.user.userId);
    const isBlackPlayer = game.blackPlayer.equals(req.user.userId);

    if (!isWhitePlayer && !isBlackPlayer) {
      return res.status(403).json({ message: 'Not a player in this game' });
    }

    // Check if there's a pending draw offer from opponent
    const hasDrawOffer = game.drawOffers && game.drawOffers.some(offer => 
      !offer.offeredBy.equals(req.user.userId)
    );

    if (!hasDrawOffer) {
      return res.status(400).json({ message: 'No draw offer to accept' });
    }

    // Accept draw
    game.status = 'finished';
    game.result = '1/2-1/2';
    game.finishedAt = new Date();

    await game.save();

    res.json({
      success: true,
      message: 'Draw accepted',
      result: game.result
    });
  } catch (error) {
    console.error('Accept draw error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;