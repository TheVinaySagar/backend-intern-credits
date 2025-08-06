const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import configurations and routes
const { connectDB, sequelize } = require('./config/database');
const creditRoutes = require('./routes/credits');
const userRoutes = require('./routes/users');
const { startDailyCreditJob } = require('./jobs/dailyCredits');

const app = express();
const PORT = process.env.PORT || 3001;

// Connect to PostgreSQL
connectDB();

// Rate limiting
const limiter = rateLimit({
  windowMs: (process.env.API_RATE_LIMIT_WINDOW || 15) * 60 * 1000, // 15 minutes
  max: process.env.API_RATE_LIMIT_MAX || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too Many Requests',
    message: 'Too many requests from this IP, please try again later.'
  }
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? 'https://your-frontend-domain.com' 
    : ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));

app.use(limiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/credits', creditRoutes);
app.use('/api/users', userRoutes);

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Test database connection
    await sequelize.authenticate();
    
    res.status(200).json({ 
      status: 'OK', 
      message: 'LawVriksh Credit Service is running',
      database: 'Connected',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      message: 'Database connection failed',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to LawVriksh Credit Management Service',
    version: '1.0.0',
    endpoints: {
      credits: {
        get: '/api/credits/:user_id',
        add: '/api/credits/:user_id/add',
        deduct: '/api/credits/:user_id/deduct',
        reset: '/api/credits/:user_id/reset',
        transactions: '/api/credits/:user_id/transactions'
      },
      users: {
        list: '/api/users',
        get: '/api/users/:user_id',
        create: '/api/users'
      },
      health: '/health'
    },
    documentation: 'See README.md for detailed API documentation'
  });
});

// Error handling middleware
app.use((err, req, res) => {
  console.error('Error:', err);
  
  // Validation errors
  if (err.isJoi) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: err.details[0].message,
      timestamp: new Date().toISOString()
    });
  }
  
  // Database errors
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Database Validation Error',
      message: err.errors[0].message,
      timestamp: new Date().toISOString()
    });
  }
  
  // Generic error
  res.status(500).json({ 
    success: false,
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false,
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`,
    timestamp: new Date().toISOString()
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`LawVriksh Credit Service running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Server URL: http://localhost:${PORT}`);
  
  // Start the daily credit job
  startDailyCreditJob();
  console.log('Daily credit job started');
});

module.exports = app;
