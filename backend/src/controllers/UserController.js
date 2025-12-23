const UserService = require('../services/UserService');
const ApiResponse = require('../utils/responses');
const { validators, ValidationError } = require('../utils/validators');
const logger = require('../utils/logger');

class UserController {
  /**
   * POST /api/users
   * Create a new user
   * Required: name, email
   */
  async createUser(req, res, next) {
    try {
      const { name, email } = req.body;

      // Validate input
      validators.requireFields({ name, email }, ['name', 'email'], 'User creation');
      validators.validateNonEmptyString(name, 'Name');
      validators.validateEmail(email);

      // Create user with validated data
      const validatedData = validators.validateUserInput({ name, email });
      const user = await UserService.createUser(validatedData.name, validatedData.email);

      if (!user) {
        throw new Error('Failed to create user');
      }

      logger.info(`User created: ${user._id}`, { name, email });
      return ApiResponse.success(res, user, 'User created successfully', 201);
    } catch (error) {
      logger.logError(error, req, 'createUser');
      next(error);
    }
  }

  /**
   * GET /api/users/:userId
   * Get user by ID
   * Params: userId (required)
   */
  async getUserById(req, res, next) {
    try {
      const { userId } = req.params;

      // Validate input
      if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
        return ApiResponse.validation(res, 'User ID is required and must be a non-empty string');
      }

      const user = await UserService.getUserById(userId);

      if (!user) {
        logger.warn(`User not found: ${userId}`);
        return ApiResponse.notFound(res, 'User');
      }

      logger.debug(`User retrieved: ${userId}`);
      return ApiResponse.success(res, user, 'User retrieved successfully');
    } catch (error) {
      logger.logError(error, req, 'getUserById');
      next(error);
    }
  }

  /**
   * GET /api/users
   * Get all users
   */
  async getAllUsers(req, res, next) {
    try {
      const users = await UserService.getAllUsers();

      logger.debug(`Retrieved ${users?.length || 0} users`);
      return ApiResponse.success(res, users || [], 'Users retrieved successfully');
    } catch (error) {
      logger.logError(error, req, 'getAllUsers');
      // Return empty array on error instead of failing
      return ApiResponse.success(res, [], 'Users retrieved (fallback mode)');
    }
  }
}

module.exports = new UserController();

module.exports = new UserController();
