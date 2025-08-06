const { sequelize } = require('../config/database');
const User = require('../models/User');
const Credit = require('../models/Credit');
const CreditTransaction = require('../models/CreditTransaction');

async function setupDatabase() {
  try {
    console.log('Setting up database...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('Database connection established');
    
    // Sync all models (create tables)
    await sequelize.sync({ force: false, alter: true });
    console.log('Database models synchronized');
    
    console.log('Database setup completed successfully!');
    
  } catch (error) {
    console.error('Database setup failed:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// Run setup if this file is executed directly
if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };
