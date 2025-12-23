const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('express-async-errors');
require('dotenv').config();

const userRoutes = require('./routes/userRoutes');
const groupRoutes = require('./routes/groupRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const balanceRoutes = require('./routes/balanceRoutes');
const errorHandler = require('./middleware/errorHandler');
const requestLogger = require('./middleware/requestLogger');
const logger = require('./utils/logger');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use(requestLogger);

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/splitwise', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ MongoDB connected');
  logger.info('MongoDB connected successfully');
})
.catch(err => {
  console.warn('⚠️ MongoDB connection error:', err.message);
  logger.warn('MongoDB connection error', { error: err.message });
  console.warn('💡 MongoDB not running. To fix:');
  console.warn('   1. Install MongoDB: https://www.mongodb.com/try/download/community');
  console.warn('   2. Start MongoDB: mongod');
  console.warn('   3. Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas');
  console.warn('   App will still work but data will not persist');
});

// Routes
app.use('/api/users', userRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/balances', balanceRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// DEBUG: Expose mockDb state
app.get('/api/debug/mockdb', (req, res) => {
  const mockDb = require('./mockDb');
  res.json({
    users: Object.keys(mockDb.users).length,
    groups: Object.keys(mockDb.groups).length,
    expenses: Object.keys(mockDb.expenses).length,
    balances: Object.keys(mockDb.balances).length,
    balancesDetail: Object.values(mockDb.balances),
    allData: {
      users: mockDb.users,
      groups: mockDb.groups,
      expenses: mockDb.expenses,
      balances: mockDb.balances
    }
  });
});

// 404 handler
app.use((req, res) => {
  const ApiResponse = require('./utils/responses');
  ApiResponse.notFound(res, 'Endpoint');
});

// Error handling middleware (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  logger.info(`Server started on port ${PORT}`);
});

module.exports = app;
