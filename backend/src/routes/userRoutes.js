const express = require('express');
const UserController = require('../controllers/UserController');
const GroupController = require('../controllers/GroupController');
const BalanceController = require('../controllers/BalanceController');

const router = express.Router();

// POST /api/users - Create user
router.post('/', UserController.createUser);

// GET /api/users/:userId/balances - Get balances for user
router.get('/:userId/balances', BalanceController.getBalancesForUser);

// GET /api/users/:userId/groups - Get all groups for a user
router.get('/:userId/groups', GroupController.getGroupsForUser);

// GET /api/users/:userId - Get user by ID
router.get('/:userId', UserController.getUserById);

// GET /api/users - Get all users
router.get('/', UserController.getAllUsers);

module.exports = router;
