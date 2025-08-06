const express = require('express');
const creditService = require('../services/creditService');
const {
  validateBody,
  validateParams,
  validateQuery,
  addCreditsSchema,
  deductCreditsSchema,
  userIdSchema,
  queryParamsSchema
} = require('../validators/creditValidators');

const router = express.Router();

// GET /api/credits/:user_id - Get current credit balance
router.get('/:user_id', 
  validateParams(userIdSchema),
  async (req, res) => {
    try {
      const { user_id } = req.params;
      const result = await creditService.getCreditBalance(user_id);
      
      res.json({
        success: true,
        message: 'Credit balance retrieved successfully',
        data: {
          user_id: result.user_id,
          credits: result.credits,
          last_updated: result.last_updated,
          user: {
            id: result.user.user_id,
            email: result.user.email,
            name: result.user.name
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'User not found',
          timestamp: new Date().toISOString()
        });
      }
      
      console.error('Error getting credit balance:', error);
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: 'Unable to retrieve credit balance',
        timestamp: new Date().toISOString()
      });
    }
  }
);

// POST /api/credits/:user_id/add - Add credits
router.post('/:user_id/add',
  validateParams(userIdSchema),
  validateBody(addCreditsSchema),
  async (req, res) => {
    try {
      const { user_id } = req.params;
      const { amount, description } = req.body;
      
      const result = await creditService.addCredits(user_id, amount, description);
      
      res.json({
        success: true,
        message: `Successfully added ${amount} credits`,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'User not found',
          timestamp: new Date().toISOString()
        });
      }
      
      console.error('Error adding credits:', error);
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: 'Unable to add credits',
        timestamp: new Date().toISOString()
      });
    }
  }
);

// POST /api/credits/:user_id/deduct - Deduct credits
router.post('/:user_id/deduct',
  validateParams(userIdSchema),
  validateBody(deductCreditsSchema),
  async (req, res) => {
    try {
      const { user_id } = req.params;
      const { amount, description } = req.body;
      
      const result = await creditService.deductCredits(user_id, amount, description);
      
      res.json({
        success: true,
        message: `Successfully deducted ${amount} credits`,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'User not found',
          timestamp: new Date().toISOString()
        });
      }
      
      if (error.message.includes('Insufficient credits')) {
        return res.status(400).json({
          success: false,
          error: 'Insufficient Credits',
          message: error.message,
          timestamp: new Date().toISOString()
        });
      }
      
      console.error('Error deducting credits:', error);
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: 'Unable to deduct credits',
        timestamp: new Date().toISOString()
      });
    }
  }
);

// PATCH /api/credits/:user_id/reset - Reset credits to zero
router.patch('/:user_id/reset',
  validateParams(userIdSchema),
  async (req, res) => {
    try {
      const { user_id } = req.params;
      const description = req.body.description || null;
      
      const result = await creditService.resetCredits(user_id, description);
      
      res.json({
        success: true,
        message: 'Credits reset to zero successfully',
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'User not found',
          timestamp: new Date().toISOString()
        });
      }
      
      console.error('Error resetting credits:', error);
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: 'Unable to reset credits',
        timestamp: new Date().toISOString()
      });
    }
  }
);

// GET /api/credits/:user_id/transactions - Get credit transaction history
router.get('/:user_id/transactions',
  validateParams(userIdSchema),
  validateQuery(queryParamsSchema),
  async (req, res) => {
    try {
      const { user_id } = req.params;
      const { limit, offset } = req.query;
      
      const result = await creditService.getCreditTransactions(user_id, limit, offset);
      
      res.json({
        success: true,
        message: 'Transaction history retrieved successfully',
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'User not found',
          timestamp: new Date().toISOString()
        });
      }
      
      console.error('Error getting transaction history:', error);
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: 'Unable to retrieve transaction history',
        timestamp: new Date().toISOString()
      });
    }
  }
);

// GET /api/credits/stats - Get credit system statistics (admin endpoint)
router.get('/system/stats', async (req, res) => {
  try {
    const stats = await creditService.getCreditStatistics();
    
    res.json({
      success: true,
      message: 'Credit statistics retrieved successfully',
      data: stats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error getting credit statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'Unable to retrieve credit statistics',
      timestamp: new Date().toISOString()
    });
  }
});

// POST /api/credits/daily-bonus - Trigger daily bonus for all users (admin endpoint)
router.post('/system/daily-bonus', async (req, res) => {
  try {
    const bonusAmount = req.body.amount || 5;
    const result = await creditService.addDailyBonusToAllUsers(bonusAmount);
    
    res.json({
      success: true,
      message: 'Daily bonus triggered successfully',
      data: result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error triggering daily bonus:', error);
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'Unable to trigger daily bonus',
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;
