require('dotenv').config();
const app = require('./app');
const { testConnection } = require('./config/database');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    const dbOk = await testConnection();
    if (!dbOk) {
      logger.error('Database connection failed. Exiting.');
      process.exit(1);
    }

    app.listen(PORT, () => {
      logger.info(`EduCMS API server running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
