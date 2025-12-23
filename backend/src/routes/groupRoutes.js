const express = require('express');
const GroupController = require('../controllers/GroupController');
const ExpenseController = require('../controllers/ExpenseController');

const router = express.Router();

// POST /api/groups - Create group
router.post('/', GroupController.createGroup);

// POST /api/groups/:groupId/members - Add member to group
router.post('/:groupId/members', GroupController.addMemberToGroup);

// POST /api/groups/:groupId/expenses - Create expense
router.post('/:groupId/expenses', ExpenseController.createExpense);

// GET /api/groups/:groupId/expenses - Get expenses for group
router.get('/:groupId/expenses', ExpenseController.getExpensesByGroup);

// GET /api/groups/:groupId - Get group by ID (least specific last to avoid param collision)
router.get('/:groupId', GroupController.getGroupById);

module.exports = router;
