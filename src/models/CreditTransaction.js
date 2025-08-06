const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const CreditTransaction = sequelize.define('CreditTransaction', {
  transaction_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'user_id'
    },
    onDelete: 'CASCADE'
  },
  transaction_type: {
    type: DataTypes.ENUM('ADD', 'DEDUCT', 'RESET', 'DAILY_BONUS'),
    allowNull: false
  },
  amount: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  previous_balance: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  new_balance: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'credit_transactions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['transaction_type']
    },
    {
      fields: ['created_at']
    }
  ]
});

// Define associations
CreditTransaction.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(CreditTransaction, { foreignKey: 'user_id', as: 'transactions' });

module.exports = CreditTransaction;
