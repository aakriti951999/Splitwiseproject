const ExpenseService = require('../services/ExpenseService');
const ApiResponse = require('../utils/responses');
const { validators, ValidationError } = require('../utils/validators');
const logger = require('../utils/logger');

class ExpenseController {
  /**
   * POST /api/groups/:groupId/expenses
   * Create expense with splits
   * Params: groupId (required)
   * Body: paidBy, amount, description, splitType, splitData (all required)
   */
  async createExpense(req, res, next) {
    try {
      const { groupId } = req.params;
      const { paidBy, amount, description, splitType, splitData } = req.body;

      // Validate input
      if (!groupId || typeof groupId !== 'string' || groupId.trim().length === 0) {
        return ApiResponse.validation(res, 'Group ID is required and must be a non-empty string');
      }

      validators.requireFields(
        { paidBy, amount, description, splitType, splitData },
        ['paidBy', 'amount', 'description', 'splitType', 'splitData'],
        'Expense creation'
      );

      validators.validateNonEmptyString(description, 'Description');
      validators.validatePositiveNumber(amount, 'Amount');
      validators.validateSplitType(splitType);

      // Validate splitData based on split type
      if (splitType === 'EQUAL') {
        if (!splitData.memberIds || !Array.isArray(splitData.memberIds) || splitData.memberIds.length === 0) {
          throw new ValidationError('Split data must contain non-empty memberIds array for EQUAL split');
        }
      } else if (splitType === 'EXACT' || splitType === 'PERCENTAGE') {
        if (!splitData.splits || !Array.isArray(splitData.splits) || splitData.splits.length === 0) {
          throw new ValidationError('Split data must contain non-empty splits array for ' + splitType + ' split');
        }
      }

      // Validate splits based on type
      if (splitType === 'EXACT') {
        validators.validateSplits(splitData.splits, splitType, amount);
      } else if (splitType === 'PERCENTAGE') {
        validators.validateSplits(splitData.splits, splitType, amount);
      }

      const expenseData = validators.validateExpenseInput({
        paidBy,
        amount,
        description,
        splitType,
        groupId
      });

      const expense = await ExpenseService.createExpense(
        groupId,
        paidBy,
        expenseData.amount,
        expenseData.description,
        splitType,
        splitData
      );

      if (!expense) {
        throw new Error('Failed to create expense');
      }

      logger.info(`Expense created: ${expense._id}`, { groupId, paidBy, amount });
      return ApiResponse.success(res, expense, 'Expense created successfully', 201);
    } catch (error) {
      logger.logError(error, req, 'createExpense');
      next(error);
    }
  }

  /**
   * GET /api/groups/:groupId/expenses
   * Get all expenses for a group
   * Params: groupId (required)
   */
  async getExpensesByGroup(req, res, next) {
    try {
      const { groupId } = req.params;

      // Validate input
      if (!groupId || typeof groupId !== 'string' || groupId.trim().length === 0) {
        return ApiResponse.validation(res, 'Group ID is required and must be a non-empty string');
      }

      const expenses = await ExpenseService.getExpensesByGroupId(groupId);

      logger.debug(`Retrieved ${expenses?.length || 0} expenses for group ${groupId}`);
      return ApiResponse.success(res, expenses || [], 'Expenses retrieved successfully');
    } catch (error) {
      logger.logError(error, req, 'getExpensesByGroup');
      next(error);
    }
  }

  /**
   * GET /api/expenses/:expenseId
   * Get expense by ID
   * Params: expenseId (required)
   */
  async getExpenseById(req, res, next) {
    try {
      const { expenseId } = req.params;

      // Validate input
      if (!expenseId || typeof expenseId !== 'string' || expenseId.trim().length === 0) {
        return ApiResponse.validation(res, 'Expense ID is required and must be a non-empty string');
      }

      const expense = await ExpenseService.getExpenseById(expenseId);

      if (!expense) {
        logger.warn(`Expense not found: ${expenseId}`);
        return ApiResponse.notFound(res, 'Expense');
      }

      logger.debug(`Expense retrieved: ${expenseId}`);
      return ApiResponse.success(res, expense, 'Expense retrieved successfully');
    } catch (error) {
      logger.logError(error, req, 'getExpenseById');
      next(error);
    }
  }
}

module.exports = new ExpenseController();
