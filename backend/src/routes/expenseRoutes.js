const express = require('express');
const ExpenseController = require('../controllers/ExpenseController');

const router = express.Router();

// GET /api/expenses/:expenseId - Get expense by ID (most specific first to avoid param collision)
router.get('/:expenseId', ExpenseController.getExpenseById);

module.exports = router;
