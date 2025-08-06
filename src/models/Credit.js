const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const Credit = sequelize.define('Credit', {
  user_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: User,
      key: 'user_id'
    },
    onDelete: 'CASCADE'
  },
  credits: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  last_updated: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'credits',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  hooks: {
    beforeUpdate: (credit) => {
      credit.last_updated = new Date();
    }
  },
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['last_updated']
    }
  ]
});

// Define associations
Credit.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasOne(Credit, { foreignKey: 'user_id', as: 'credit' });

module.exports = Credit;
