import { Router } from 'express';
import User from '@/models/User';
import Game from '@/models/Game';
import { auth } from '@/middleware/auth';
import multer from 'multer';
import path from 'path';

const router = Router();

// Configure multer for avatar uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/avatars/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, req.user.userId + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's game statistics
    const [totalGames, wins, losses, draws] = await Promise.all([
      Game.countDocuments({
        $or: [
          { whitePlayer: user._id },
          { blackPlayer: user._id }
        ],
        status: 'finished'
      }),
      Game.countDocuments({
        winner: user._id
      }),
      Game.countDocuments({
        $or: [
          { whitePlayer: user._id, result: '0-1' },
          { blackPlayer: user._id, result: '1-0' }
        ]
      }),
      Game.countDocuments({
        $or: [
          { whitePlayer: user._id },
          { blackPlayer: user._id }
        ],
        result: '1/2-1/2'
      })
    ]);

    const userProfile = {
      ...user.toObject(),
      stats: {
        totalGames,
        wins,
        losses,
        draws,
        winRate: totalGames > 0 ? ((wins / totalGames) * 100).toFixed(1) : 0
      }
    };

    res.json(userProfile);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get public user profile
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password -email');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's game statistics
    const [totalGames, wins, losses, draws] = await Promise.all([
      Game.countDocuments({
        $or: [
          { whitePlayer: user._id },
          { blackPlayer: user._id }
        ],
        status: 'finished'
      }),
      Game.countDocuments({
        winner: user._id
      }),
      Game.countDocuments({
        $or: [
          { whitePlayer: user._id, result: '0-1' },
          { blackPlayer: user._id, result: '1-0' }
        ]
      }),
      Game.countDocuments({
        $or: [
          { whitePlayer: user._id },
          { blackPlayer: user._id }
        ],
        result: '1/2-1/2'
      })
    ]);

    const publicProfile = {
      id: user._id,
      username: user.username,
      avatar: user.avatar,
      rating: user.rating,
      title: user.title,
      country: user.country,
      joinedAt: user.createdAt,
      lastSeen: user.lastSeen,
      isOnline: user.isOnline,
      stats: {
        totalGames,
        wins,
        losses,
        draws,
        winRate: totalGames > 0 ? ((wins / totalGames) * 100).toFixed(1) : 0
      }
    };

    res.json(publicProfile);
  } catch (error) {
    console.error('Get public profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { username, bio, country, preferences } = req.body;
    const updateFields = {};

    if (username) {
      // Check if username is already taken
      const existingUser = await User.findOne({ 
        username, 
        _id: { $ne: req.user.userId } 
      });
      
      if (existingUser) {
        return res.status(400).json({ message: 'Username already taken' });
      }
      
      updateFields.username = username;
    }

    if (bio !== undefined) updateFields.bio = bio;
    if (country) updateFields.country = country;
    if (preferences) updateFields.preferences = preferences;

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      updateFields,
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload avatar
router.post('/avatar', auth, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    
    await User.findByIdAndUpdate(req.user.userId, {
      avatar: avatarUrl
    });

    res.json({
      message: 'Avatar uploaded successfully',
      avatar: avatarUrl
    });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Search users
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const { limit = 10 } = req.query;

    if (!query || query.length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters' });
    }

    const users = await User.find({
      username: { $regex: query, $options: 'i' }
    })
    .select('username avatar rating title country isOnline')
    .limit(parseInt(limit));

    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's recent games
router.get('/:userId/games', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const games = await Game.find({
      $or: [
        { whitePlayer: req.params.userId },
        { blackPlayer: req.params.userId }
      ],
      status: 'finished'
    })
    .populate('whitePlayer', 'username rating avatar')
    .populate('blackPlayer', 'username rating avatar')
    .sort({ finishedAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const total = await Game.countDocuments({
      $or: [
        { whitePlayer: req.params.userId },
        { blackPlayer: req.params.userId }
      ],
      status: 'finished'
    });

    res.json({
      games,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    console.error('Get user games error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get leaderboard
router.get('/leaderboard/:category?', async (req, res) => {
  try {
    const { category = 'overall' } = req.params;
    const { limit = 50 } = req.query;

    const sortField = category === 'overall' ? 'rating' : 'rating';
    
    const users = await User.find({})
      .select('username avatar rating title country')
      .sort({ [sortField]: -1 })
      .limit(parseInt(limit));

    res.json(users);
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Follow user
router.post('/:userId/follow', auth, async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    
    if (targetUserId === req.user.userId) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const currentUser = await User.findById(req.user.userId);
    
    // Check if already following
    if (currentUser.following.includes(targetUserId)) {
      return res.status(400).json({ message: 'Already following this user' });
    }

    // Add to following list
    currentUser.following.push(targetUserId);
    await currentUser.save();

    // Add to target user's followers
    targetUser.followers.push(req.user.userId);
    await targetUser.save();

    res.json({ message: 'Successfully followed user' });
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Unfollow user
router.post('/:userId/unfollow', auth, async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    
    const currentUser = await User.findById(req.user.userId);
    const targetUser = await User.findById(targetUserId);
    
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Remove from following list
    currentUser.following = currentUser.following.filter(
      id => !id.equals(targetUserId)
    );
    await currentUser.save();

    // Remove from target user's followers
    targetUser.followers = targetUser.followers.filter(
      id => !id.equals(req.user.userId)
    );
    await targetUser.save();

    res.json({ message: 'Successfully unfollowed user' });
  } catch (error) {
    console.error('Unfollow user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's followers
router.get('/:userId/followers', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('followers', 'username avatar rating title');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user.followers);
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's following
router.get('/:userId/following', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('following', 'username avatar rating title');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user.following);
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;