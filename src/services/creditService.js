const { sequelize } = require('../config/database');
const User = require('../models/User');
const Credit = require('../models/Credit');
const CreditTransaction = require('../models/CreditTransaction');

class CreditService {
  
  // Get user's current credit balance
  async getCreditBalance(userId) {
    const user = await User.findByPk(userId, {
      include: [{
        model: Credit,
        as: 'credit'
      }]
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (!user.credit) {
      // Initialize credit record if it doesn't exist
      await Credit.create({
        user_id: userId,
        credits: 0
      });
      return {
        user_id: userId,
        credits: 0,
        last_updated: new Date(),
        user: user
      };
    }

    return {
      user_id: userId,
      credits: user.credit.credits,
      last_updated: user.credit.last_updated,
      user: user
    };
  }

  // Add credits to user account
  async addCredits(userId, amount, description = null) {
    const transaction = await sequelize.transaction();
    
    try {
      // Validate user exists
      const user = await User.findByPk(userId, { transaction });
      if (!user) {
        throw new Error('User not found');
      }

      // Get or create credit record
      let [credit] = await Credit.findOrCreate({
        where: { user_id: userId },
        defaults: { credits: 0 },
        transaction
      });

      const previousBalance = credit.credits;
      const newBalance = previousBalance + amount;

      // Update credit balance
      await credit.update({ 
        credits: newBalance,
        last_updated: new Date()
      }, { transaction });

      // Record transaction
      await CreditTransaction.create({
        user_id: userId,
        transaction_type: 'ADD',
        amount: amount,
        previous_balance: previousBalance,
        new_balance: newBalance,
        description: description || `Added ${amount} credits`
      }, { transaction });

      await transaction.commit();

      return {
        user_id: userId,
        previous_balance: previousBalance,
        amount_added: amount,
        new_balance: newBalance,
        last_updated: credit.last_updated
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Deduct credits from user account
  async deductCredits(userId, amount, description = null) {
    const transaction = await sequelize.transaction();
    
    try {
      // Validate user exists
      const user = await User.findByPk(userId, { transaction });
      if (!user) {
        throw new Error('User not found');
      }

      // Get credit record
      const credit = await Credit.findOne({
        where: { user_id: userId },
        transaction
      });

      if (!credit) {
        throw new Error('User has no credit record');
      }

      const previousBalance = credit.credits;
      
      // Check if user has sufficient credits
      if (previousBalance < amount) {
        throw new Error(`Insufficient credits. Current balance: ${previousBalance}, Required: ${amount}`);
      }

      const newBalance = previousBalance - amount;

      // Update credit balance
      await credit.update({ 
        credits: newBalance,
        last_updated: new Date()
      }, { transaction });

      // Record transaction
      await CreditTransaction.create({
        user_id: userId,
        transaction_type: 'DEDUCT',
        amount: amount,
        previous_balance: previousBalance,
        new_balance: newBalance,
        description: description || `Deducted ${amount} credits`
      }, { transaction });

      await transaction.commit();

      return {
        user_id: userId,
        previous_balance: previousBalance,
        amount_deducted: amount,
        new_balance: newBalance,
        last_updated: credit.last_updated
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Reset credits to zero
  async resetCredits(userId, description = null) {
    const transaction = await sequelize.transaction();
    
    try {
      // Validate user exists
      const user = await User.findByPk(userId, { transaction });
      if (!user) {
        throw new Error('User not found');
      }

      // Get or create credit record
      let [credit] = await Credit.findOrCreate({
        where: { user_id: userId },
        defaults: { credits: 0 },
        transaction
      });

      const previousBalance = credit.credits;

      // Reset credits to zero
      await credit.update({ 
        credits: 0,
        last_updated: new Date()
      }, { transaction });

      // Record transaction
      await CreditTransaction.create({
        user_id: userId,
        transaction_type: 'RESET',
        amount: previousBalance,
        previous_balance: previousBalance,
        new_balance: 0,
        description: description || 'Credits reset to zero'
      }, { transaction });

      await transaction.commit();

      return {
        user_id: userId,
        previous_balance: previousBalance,
        new_balance: 0,
        last_updated: credit.last_updated
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Get credit transaction history
  async getCreditTransactions(userId, limit = 50, offset = 0) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const { count, rows } = await CreditTransaction.findAndCountAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      limit: limit,
      offset: offset,
      include: [{
        model: User,
        as: 'user',
        attributes: ['user_id', 'email', 'name']
      }]
    });

    return {
      user_id: userId,
      transactions: rows,
      total: count,
      limit: limit,
      offset: offset
    };
  }

  // Add daily bonus credits to all users
  async addDailyBonusToAllUsers(bonusAmount = 5) {
    const transaction = await sequelize.transaction();
    
    try {
      console.log(`Starting daily credit bonus: ${bonusAmount} credits per user`);
      
      // Get all active users
      const users = await User.findAll({
        where: { is_active: true },
        transaction
      });

      let successCount = 0;
      let errorCount = 0;

      for (const user of users) {
        try {
          // Get or create credit record
          let [credit] = await Credit.findOrCreate({
            where: { user_id: user.user_id },
            defaults: { credits: 0 },
            transaction
          });

          const previousBalance = credit.credits;
          const newBalance = previousBalance + bonusAmount;

          // Update credit balance
          await credit.update({ 
            credits: newBalance,
            last_updated: new Date()
          }, { transaction });

          // Record transaction
          await CreditTransaction.create({
            user_id: user.user_id,
            transaction_type: 'DAILY_BONUS',
            amount: bonusAmount,
            previous_balance: previousBalance,
            new_balance: newBalance,
            description: `Daily bonus: ${bonusAmount} credits`
          }, { transaction });

          successCount++;
        } catch (userError) {
          console.error(`Error adding daily bonus for user ${user.user_id}:`, userError.message);
          errorCount++;
        }
      }

      await transaction.commit();

      console.log(`Daily bonus completed: ${successCount} users updated, ${errorCount} errors`);
      
      return {
        success: true,
        bonus_amount: bonusAmount,
        users_updated: successCount,
        errors: errorCount,
        total_users: users.length,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      await transaction.rollback();
      console.error('Daily bonus failed:', error.message);
      throw error;
    }
  }

  // Get credit statistics
  async getCreditStatistics() {
    const stats = await sequelize.query(`
      SELECT 
        COUNT(DISTINCT u.user_id) as total_users,
        COUNT(DISTINCT c.user_id) as users_with_credits,
        COALESCE(SUM(c.credits), 0) as total_credits,
        COALESCE(AVG(c.credits), 0) as average_credits,
        COALESCE(MAX(c.credits), 0) as max_credits,
        COALESCE(MIN(c.credits), 0) as min_credits
      FROM users u
      LEFT JOIN credits c ON u.user_id = c.user_id
      WHERE u.is_active = true
    `, { type: sequelize.QueryTypes.SELECT });

    const transactionStats = await sequelize.query(`
      SELECT 
        transaction_type,
        COUNT(*) as count,
        SUM(amount) as total_amount
      FROM credit_transactions 
      WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY transaction_type
      ORDER BY count DESC
    `, { type: sequelize.QueryTypes.SELECT });

    return {
      user_statistics: stats[0],
      transaction_statistics: transactionStats,
      generated_at: new Date().toISOString()
    };
  }
}

module.exports = new CreditService();
