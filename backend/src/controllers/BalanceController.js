const BalanceService = require('../services/BalanceService');
const ApiResponse = require('../utils/responses');
const { validators, ValidationError } = require('../utils/validators');
const logger = require('../utils/logger');

class BalanceController {
  /**
   * GET /api/users/:userId/balances
   * Get all balances for a user
   * Params: userId (required)
   */
  async getBalancesForUser(req, res, next) {
    try {
      const { userId } = req.params;

      // Validate input
      if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
        return ApiResponse.validation(res, 'User ID is required and must be a non-empty string');
      }

      const balances = await BalanceService.getBalancesForUser(userId);

      logger.debug(`Retrieved balances for user ${userId}`);
      return ApiResponse.success(res, balances || [], 'Balances retrieved successfully');
    } catch (error) {
      logger.logError(error, req, 'getBalancesForUser');
      next(error);
    }
  }

  /**
   * POST /api/balances/settle
   * Settle a debt between two users
   * Body: fromUserId, toUserId, amount (all required)
   */
  async settleBalance(req, res, next) {
    try {
      const { fromUserId, toUserId, amount } = req.body;

      console.log('[BalanceController.settleBalance] Received:', { fromUserId, toUserId, amount, amountType: typeof amount });

      // Validate input
      validators.requireFields(
        { fromUserId, toUserId, amount },
        ['fromUserId', 'toUserId', 'amount'],
        'Settlement'
      );

      // Convert amount to number if it's a string
      const amountNumber = typeof amount === 'string' ? parseFloat(amount) : amount;

      validators.validateNonNegativeNumber(amountNumber, 'Amount');

      if (fromUserId === toUserId) {
        return ApiResponse.validation(res, 'User cannot settle debt with themselves');
      }

      if (amountNumber === 0) {
        return ApiResponse.validation(res, 'Amount must be greater than 0');
      }

      await BalanceService.settleBalance(fromUserId, toUserId, amountNumber);

      logger.info(`Debt settled: ${fromUserId} -> ${toUserId} = $${amountNumber}`, { fromUserId, toUserId, amount: amountNumber });
      return ApiResponse.success(res, null, `Settlement of $${amountNumber.toFixed(2)} recorded successfully`);
    } catch (error) {
      console.error('[BalanceController.settleBalance] Error:', error.message);
      logger.logError(error, req, 'settleBalance');
      next(error);
    }
  }

  /**
   * GET /api/balances/simplified/:groupId
   * Get simplified balances for a group
   * Params: groupId (required)
   */
  async getSimplifiedBalances(req, res, next) {
    try {
      const { groupId } = req.params;

      // Validate input
      if (!groupId || typeof groupId !== 'string' || groupId.trim().length === 0) {
        return ApiResponse.validation(res, 'Group ID is required and must be a non-empty string');
      }

      const balances = await BalanceService.getSimplifiedBalances(groupId);

      logger.debug(`Retrieved simplified balances for group ${groupId}`);
      return ApiResponse.success(res, balances || [], 'Simplified balances retrieved successfully');
    } catch (error) {
      logger.logError(error, req, 'getSimplifiedBalances');
      next(error);
    }
  }
}

module.exports = new BalanceController();
