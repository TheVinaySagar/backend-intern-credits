const express = require('express');
const User = require('../models/User');
const Credit = require('../models/Credit');
const {
  validateBody,
  validateParams,
  validateQuery,
  createUserSchema,
  userIdSchema,
  queryParamsSchema
} = require('../validators/creditValidators');

const router = express.Router();

// GET /api/users - Get all users
router.get('/',
  validateQuery(queryParamsSchema),
  async (req, res) => {
    try {
      const { limit, offset } = req.query;
      
      const { count, rows } = await User.findAndCountAll({
        limit: limit,
        offset: offset,
        order: [['created_at', 'DESC']],
        include: [{
          model: Credit,
          as: 'credit',
          required: false
        }],
        attributes: ['user_id', 'email', 'name', 'is_active', 'created_at', 'updated_at']
      });
      
      res.json({
        success: true,
        message: 'Users retrieved successfully',
        data: {
          users: rows,
          total: count,
          limit: limit,
          offset: offset
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting users:', error);
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: 'Unable to retrieve users',
        timestamp: new Date().toISOString()
      });
    }
  }
);

// GET /api/users/:user_id - Get specific user
router.get('/:user_id',
  validateParams(userIdSchema),
  async (req, res) => {
    try {
      const { user_id } = req.params;
      
      const user = await User.findByPk(user_id, {
        include: [{
          model: Credit,
          as: 'credit',
          required: false
        }],
        attributes: ['user_id', 'email', 'name', 'is_active', 'created_at', 'updated_at']
      });
      
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'User not found',
          timestamp: new Date().toISOString()
        });
      }
      
      res.json({
        success: true,
        message: 'User retrieved successfully',
        data: {
          user: user
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting user:', error);
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: 'Unable to retrieve user',
        timestamp: new Date().toISOString()
      });
    }
  }
);

// POST /api/users - Create new user
router.post('/',
  validateBody(createUserSchema),
  async (req, res) => {
    try {
      const { email, name } = req.body;
      
      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: 'Conflict',
          message: 'User with this email already exists',
          timestamp: new Date().toISOString()
        });
      }
      
      // Create new user
      const user = await User.create({
        email,
        name
      });
      
      // Initialize credit record
      await Credit.create({
        user_id: user.user_id,
        credits: 0
      });
      
      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: {
          user: {
            user_id: user.user_id,
            email: user.email,
            name: user.name,
            is_active: user.is_active,
            created_at: user.created_at
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error creating user:', error);
      
      // Handle unique constraint violations
      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
          success: false,
          error: 'Conflict',
          message: 'User with this email already exists',
          timestamp: new Date().toISOString()
        });
      }
      
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: 'Unable to create user',
        timestamp: new Date().toISOString()
      });
    }
  }
);

// PATCH /api/users/:user_id - Update user
router.patch('/:user_id',
  validateParams(userIdSchema),
  async (req, res) => {
    try {
      const { user_id } = req.params;
      const allowedUpdates = ['name', 'is_active'];
      const updates = {};
      
      // Filter allowed updates
      Object.keys(req.body).forEach(key => {
        if (allowedUpdates.includes(key)) {
          updates[key] = req.body[key];
        }
      });
      
      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Bad Request',
          message: 'No valid updates provided',
          timestamp: new Date().toISOString()
        });
      }
      
      const [updatedRows] = await User.update(updates, {
        where: { user_id: user_id },
        returning: true
      });
      
      if (updatedRows === 0) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'User not found',
          timestamp: new Date().toISOString()
        });
      }
      
      const updatedUser = await User.findByPk(user_id, {
        include: [{
          model: Credit,
          as: 'credit',
          required: false
        }],
        attributes: ['user_id', 'email', 'name', 'is_active', 'created_at', 'updated_at']
      });
      
      res.json({
        success: true,
        message: 'User updated successfully',
        data: {
          user: updatedUser
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating user:', error);
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: 'Unable to update user',
        timestamp: new Date().toISOString()
      });
    }
  }
);

// DELETE /api/users/:user_id - Soft delete user (deactivate)
router.delete('/:user_id',
  validateParams(userIdSchema),
  async (req, res) => {
    try {
      const { user_id } = req.params;
      
      const [updatedRows] = await User.update(
        { is_active: false },
        { where: { user_id: user_id } }
      );
      
      if (updatedRows === 0) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'User not found',
          timestamp: new Date().toISOString()
        });
      }
      
      res.json({
        success: true,
        message: 'User deactivated successfully',
        data: {
          user_id: user_id,
          is_active: false
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error deactivating user:', error);
      res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: 'Unable to deactivate user',
        timestamp: new Date().toISOString()
      });
    }
  }
);

module.exports = router;
