import { Router } from 'express';
import Tournament from '@/models/Tournament';
import User from '@/models/User';
import { auth } from '@/middleware/auth';

const router = Router();

// Get tournaments
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      format, 
      search 
    } = req.query;

    const query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (format) {
      query.format = format;
    }
    
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const tournaments = await Tournament.find(query)
      .populate('organizer', 'username avatar')
      .populate('participants.player', 'username rating avatar')
      .sort({ startDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Tournament.countDocuments(query);

    res.json({
      tournaments,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    console.error('Get tournaments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get specific tournament
router.get('/:tournamentId', async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.tournamentId)
      .populate('organizer', 'username avatar')
      .populate('participants.player', 'username rating avatar')
      .populate('rounds.matches.whitePlayer', 'username rating avatar')
      .populate('rounds.matches.blackPlayer', 'username rating avatar');

    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    res.json(tournament);
  } catch (error) {
    console.error('Get tournament error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create tournament
router.post('/', auth, async (req, res) => {
  try {
    const {
      name,
      description,
      format = 'swiss',
      timeControl,
      maxParticipants = 16,
      entryFee = 0,
      prizePool = 0,
      startDate,
      registrationDeadline
    } = req.body;

    // Validate required fields
    if (!name || !timeControl || !startDate) {
      return res.status(400).json({ 
        message: 'Name, time control, and start date are required' 
      });
    }

    // Validate start date
    const startDateTime = new Date(startDate);
    if (startDateTime <= new Date()) {
      return res.status(400).json({ 
        message: 'Start date must be in the future' 
      });
    }

    const tournament = new Tournament({
      name,
      description,
      format,
      timeControl,
      maxParticipants,
      entryFee,
      prizePool,
      startDate: startDateTime,
      registrationDeadline: registrationDeadline ? new Date(registrationDeadline) : startDateTime,
      organizer: req.user.userId
    });

    await tournament.save();
    await tournament.populate('organizer', 'username avatar');

    res.status(201).json(tournament);
  } catch (error) {
    console.error('Create tournament error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Join tournament
router.post('/:tournamentId/join', auth, async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.tournamentId);

    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    if (tournament.status !== 'upcoming') {
      return res.status(400).json({ message: 'Tournament registration is closed' });
    }

    if (tournament.participants.length >= tournament.maxParticipants) {
      return res.status(400).json({ message: 'Tournament is full' });
    }

    // Check if user already joined
    const alreadyJoined = tournament.participants.some(
      p => p.player.equals(req.user.userId)
    );

    if (alreadyJoined) {
      return res.status(400).json({ message: 'Already registered for this tournament' });
    }

    // Check registration deadline
    if (tournament.registrationDeadline && new Date() > tournament.registrationDeadline) {
      return res.status(400).json({ message: 'Registration deadline has passed' });
    }

    // Add participant
    tournament.participants.push({
      player: req.user.userId,
      joinedAt: new Date()
    });

    await tournament.save();
    await tournament.populate('participants.player', 'username rating avatar');

    res.json({
      message: 'Successfully joined tournament',
      tournament
    });
  } catch (error) {
    console.error('Join tournament error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Leave tournament
router.post('/:tournamentId/leave', auth, async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.tournamentId);

    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    if (tournament.status !== 'upcoming') {
      return res.status(400).json({ message: 'Cannot leave tournament after it has started' });
    }

    // Remove participant
    tournament.participants = tournament.participants.filter(
      p => !p.player.equals(req.user.userId)
    );

    await tournament.save();

    res.json({ message: 'Successfully left tournament' });
  } catch (error) {
    console.error('Leave tournament error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Start tournament (organizer only)
router.post('/:tournamentId/start', auth, async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.tournamentId);

    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    if (!tournament.organizer.equals(req.user.userId)) {
      return res.status(403).json({ message: 'Only organizer can start tournament' });
    }

    if (tournament.status !== 'upcoming') {
      return res.status(400).json({ message: 'Tournament has already started or finished' });
    }

    if (tournament.participants.length < 2) {
      return res.status(400).json({ message: 'Need at least 2 participants to start' });
    }

    // Generate first round pairings
    const participants = tournament.participants.map(p => p.player);
    const pairings = generatePairings(participants, tournament.format);

    tournament.status = 'active';
    tournament.actualStartDate = new Date();
    tournament.rounds = [{
      roundNumber: 1,
      matches: pairings,
      status: 'active'
    }];

    await tournament.save();

    res.json({
      message: 'Tournament started successfully',
      tournament
    });
  } catch (error) {
    console.error('Start tournament error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get tournament standings
router.get('/:tournamentId/standings', async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.tournamentId)
      .populate('participants.player', 'username rating avatar');

    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    // Calculate standings based on tournament format
    const standings = calculateStandings(tournament);

    res.json(standings);
  } catch (error) {
    console.error('Get standings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit match result (organizer or players)
router.post('/:tournamentId/matches/:matchId/result', auth, async (req, res) => {
  try {
    const { result, pgn } = req.body;
    
    const tournament = await Tournament.findById(req.params.tournamentId);
    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    // Find the match
    let match = null;
    let currentRound = null;
    
    for (const round of tournament.rounds) {
      const foundMatch = round.matches.find(m => m._id.toString() === req.params.matchId);
      if (foundMatch) {
        match = foundMatch;
        currentRound = round;
        break;
      }
    }

    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    // Check permissions
    const isOrganizer = tournament.organizer.equals(req.user.userId);
    const isPlayer = match.whitePlayer.equals(req.user.userId) || 
                     match.blackPlayer.equals(req.user.userId);

    if (!isOrganizer && !isPlayer) {
      return res.status(403).json({ message: 'Not authorized to submit result' });
    }

    // Update match result
    match.result = result;
    match.pgn = pgn;
    match.status = 'completed';
    match.completedAt = new Date();

    await tournament.save();

    // Check if round is complete and generate next round if needed
    const allMatchesComplete = currentRound.matches.every(m => m.status === 'completed');
    if (allMatchesComplete && tournament.format === 'swiss') {
      // Generate next round for Swiss system
      // This would need more complex Swiss pairing logic
    }

    res.json({ message: 'Match result submitted successfully' });
  } catch (error) {
    console.error('Submit match result error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to generate pairings
function generatePairings(participants, format) {
  const pairings = [];
  
  if (format === 'swiss' || format === 'roundrobin') {
    // Simple pairing for first round (random pairing)
    const shuffled = [...participants].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < shuffled.length; i += 2) {
      if (i + 1 < shuffled.length) {
        pairings.push({
          whitePlayer: shuffled[i],
          blackPlayer: shuffled[i + 1],
          status: 'pending'
        });
      }
    }
  }
  
  return pairings;
}

// Helper function to calculate standings
function calculateStandings(tournament) {
  const standings = [];
  
  for (const participant of tournament.participants) {
    let points = 0;
    let gamesPlayed = 0;
    
    // Calculate points from all completed matches
    for (const round of tournament.rounds) {
      for (const match of round.matches) {
        if (match.status === 'completed' && 
            (match.whitePlayer.equals(participant.player._id) || 
             match.blackPlayer.equals(participant.player._id))) {
          
          gamesPlayed++;
          
          if (match.result === '1-0') {
            points += match.whitePlayer.equals(participant.player._id) ? 1 : 0;
          } else if (match.result === '0-1') {
            points += match.blackPlayer.equals(participant.player._id) ? 1 : 0;
          } else if (match.result === '1/2-1/2') {
            points += 0.5;
          }
        }
      }
    }
    
    standings.push({
      player: participant.player,
      points,
      gamesPlayed,
      rank: 0 // Will be calculated after sorting
    });
  }
  
  // Sort by points (descending)
  standings.sort((a, b) => b.points - a.points);
  
  // Assign ranks
  standings.forEach((standing, index) => {
    standing.rank = index + 1;
  });
  
  return standings;
}

export default router;