const express = require('express');
const BalanceController = require('../controllers/BalanceController');

const router = express.Router();

// POST /api/balances/settle - Settle balance
router.post('/settle', BalanceController.settleBalance);

// GET /api/balances/simplified/:groupId - Get simplified balances
router.get('/simplified/:groupId', BalanceController.getSimplifiedBalances);

module.exports = router;
