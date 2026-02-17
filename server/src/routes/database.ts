import express from 'express';
import User from '@/models/User';
import Game from '@/models/Game';
import Tournament from '@/models/Tournament';
import { logger } from '@/utils/logger';

const router = express.Router();

// Test database connectivity
router.get('/test-db', async (req, res) => {
  try {
    // Test basic connectivity
    logger.info('Testing database connection...');
    
    // Test User model
    const userCount = await User.countDocuments();
    
    // Test Game model
    const gameCount = await Game.countDocuments();
    
    // Test Tournament model
    const tournamentCount = await Tournament.countDocuments();
    
    res.json({
      status: 'success',
      message: 'Database connection successful',
      collections: {
        users: userCount,
        games: gameCount,
        tournaments: tournamentCount
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error('Database test failed:', error);
    res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// Create a test user (for development only)
router.post('/create-test-user', async (req, res) => {
  try {
    const testUser = new User({
      username: 'testuser' + Date.now().toString().slice(-6), // Last 6 digits to keep it short
      email: 'test' + Date.now() + '@example.com',
      password: 'hashedpassword123', // In real app this would be properly hashed
      rating: 1200,
      profile: {
        firstName: 'Test',
        lastName: 'User',
        bio: 'Test user for database verification'
      }
    });
    
    const savedUser = await testUser.save();
    
    res.json({
      status: 'success',
      message: 'Test user created successfully',
      userId: savedUser._id,
      username: savedUser.username,
      email: savedUser.email,
      rating: savedUser.rating
    });
    
  } catch (error) {
    logger.error('Failed to create test user:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create test user',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get all users (for development only)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find()
      .select('username email rating.classical profile.firstName profile.lastName createdAt')
      .sort({ createdAt: -1 })
      .limit(10);
    
    res.json({
      status: 'success',
      count: users.length,
      users: users
    });
    
  } catch (error) {
    logger.error('Failed to fetch users:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch users',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Clear test data (for development only)
router.delete('/clear-test-data', async (req, res) => {
  try {
    // Only allow in development
    if (process.env.NODE_ENV !== 'development') {
      return res.status(403).json({
        status: 'error',
        message: 'This operation is only allowed in development mode'
      });
    }
    
    // Delete test users
    const deletedUsers = await User.deleteMany({
      username: { $regex: /^testuser_/ }
    });
    
    res.json({
      status: 'success',
      message: 'Test data cleared successfully',
      deletedUsers: deletedUsers.deletedCount
    });
    
  } catch (error) {
    logger.error('Failed to clear test data:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to clear test data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;