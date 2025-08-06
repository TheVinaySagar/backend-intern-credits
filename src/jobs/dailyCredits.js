const cron = require('node-cron');
const creditService = require('../services/creditService');

// Daily credit bonus job - runs every day at midnight UTC
const startDailyCreditJob = () => {
  // Cron pattern: "0 0 * * *" means every day at 00:00 (midnight) UTC
  const job = cron.schedule('0 0 * * *', async () => {
    try {
      console.log('Starting scheduled daily credit bonus job...');
      const result = await creditService.addDailyBonusToAllUsers(5);
      console.log('Daily credit bonus completed:', result);
    } catch (error) {
      console.error('Daily credit bonus job failed:', error.message);
    }
  }, {
    scheduled: true,
    timezone: 'UTC'
  });

  console.log('Daily credit job scheduled for midnight UTC');
  return job;
};

// testing/development:

// Run every minute (for testing)
// const startTestCreditJob = () => {
//   const job = cron.schedule('* * * * *', async () => {
//     try {
//       console.log('Running test credit bonus job...');
//       const result = await creditService.addDailyBonusToAllUsers(1);
//       console.log('Test credit bonus completed:', result);
//     } catch (error) {
//       console.error('Test credit bonus job failed:', error.message);
//     }
//   }, {
//     scheduled: true, // Start as disabled
//     timezone: "UTC"
//   });

//   return job;
// };

// // Run every hour (for development)
// const startHourlyCreditJob = () => {
//   const job = cron.schedule('0 * * * *', async () => {
//     try {
//       console.log('Running hourly credit bonus job...');
//       const result = await creditService.addDailyBonusToAllUsers(2);
//       console.log('Hourly credit bonus completed:', result);
//     } catch (error) {
//       console.error('Hourly credit bonus job failed:', error.message);
//     }
//   }, {
//     scheduled: false, // Start as disabled
//     timezone: "UTC"
//   });

//   return job;
// };

// // Manual trigger function for testing
// const triggerDailyCreditBonus = async (bonusAmount = 5) => {
//   try {
//     console.log('Manually triggering daily credit bonus...');
//     const result = await creditService.addDailyBonusToAllUsers(bonusAmount);
//     console.log('Manual credit bonus completed:', result);
//     return result;
//   } catch (error) {
//     console.error('Manual credit bonus failed:', error.message);
//     throw error;
//   }
// };

// // Function to get information about scheduled jobs
const getJobInfo = () => {
  return {
    dailyJob: {
      pattern: '0 0 * * *',
      description: 'Runs every day at midnight UTC',
      bonusAmount: 5,
      timezone: 'UTC'
    },
    testJob: {
      pattern: '* * * * *',
      description: 'Runs every minute (for testing)',
      bonusAmount: 1,
      timezone: 'UTC'
    },
    hourlyJob: {
      pattern: '0 * * * *',
      description: 'Runs every hour (for development)',
      bonusAmount: 2,
      timezone: 'UTC'
    }
  };
};

module.exports = {
  startDailyCreditJob,
  // startTestCreditJob,
  // startHourlyCreditJob,
  // triggerDailyCreditBonus,
  getJobInfo
};
