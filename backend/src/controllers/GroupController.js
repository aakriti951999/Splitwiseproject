const GroupService = require('../services/GroupService');
const ApiResponse = require('../utils/responses');
const { validators, ValidationError } = require('../utils/validators');
const logger = require('../utils/logger');

class GroupController {
  /**
   * POST /api/groups
   * Create a new group
   * Required: name, createdBy
   */
  async createGroup(req, res, next) {
    try {
      const { name, createdBy, description } = req.body;

      // Validate input
      validators.requireFields({ name, createdBy }, ['name', 'createdBy'], 'Group creation');
      validators.validateNonEmptyString(name, 'Group name');

      // Create group with validated data
      const validatedData = validators.validateGroupInput({ name, description });
      const group = await GroupService.createGroup(validatedData.name, createdBy, validatedData.description);

      if (!group) {
        throw new Error('Failed to create group');
      }

      logger.info(`Group created: ${group._id}`, { name, createdBy });
      return ApiResponse.success(res, group, 'Group created successfully', 201);
    } catch (error) {
      logger.logError(error, req, 'createGroup');
      next(error);
    }
  }

  /**
   * GET /api/groups/:groupId
   * Get group by ID
   * Params: groupId (required)
   */
  async getGroupById(req, res, next) {
    try {
      const { groupId } = req.params;

      // Validate input
      if (!groupId || typeof groupId !== 'string' || groupId.trim().length === 0) {
        return ApiResponse.validation(res, 'Group ID is required and must be a non-empty string');
      }

      const group = await GroupService.getGroupById(groupId);

      if (!group) {
        logger.warn(`Group not found: ${groupId}`);
        return ApiResponse.notFound(res, 'Group');
      }

      logger.debug(`Group retrieved: ${groupId}`);
      return ApiResponse.success(res, group, 'Group retrieved successfully');
    } catch (error) {
      logger.logError(error, req, 'getGroupById');
      next(error);
    }
  }

  /**
   * POST /api/groups/:groupId/members
   * Add member to group
   * Params: groupId (required)
   * Body: userId (required)
   */
  async addMemberToGroup(req, res, next) {
    try {
      const { groupId } = req.params;
      const { userId } = req.body;

      // Validate input
      if (!groupId || typeof groupId !== 'string' || groupId.trim().length === 0) {
        return ApiResponse.validation(res, 'Group ID is required and must be a non-empty string');
      }

      validators.requireFields({ userId }, ['userId'], 'Add member');

      const group = await GroupService.addMemberToGroup(groupId, userId);

      if (!group) {
        return ApiResponse.notFound(res, 'Group');
      }

      logger.info(`Member added to group: ${groupId}`, { userId });
      return ApiResponse.success(res, group, 'Member added to group successfully');
    } catch (error) {
      logger.logError(error, req, 'addMemberToGroup');
      next(error);
    }
  }

  /**
   * GET /api/users/:userId/groups
   * Get all groups for a user
   * Params: userId (required)
   */
  async getGroupsForUser(req, res, next) {
    try {
      const { userId } = req.params;

      // Validate input
      if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
        return ApiResponse.validation(res, 'User ID is required and must be a non-empty string');
      }

      const groups = await GroupService.getGroupsForUser(userId);

      logger.debug(`Retrieved ${groups?.length || 0} groups for user ${userId}`);
      return ApiResponse.success(res, groups || [], 'Groups retrieved successfully');
    } catch (error) {
      logger.logError(error, req, 'getGroupsForUser');
      next(error);
    }
  }
}

module.exports = new GroupController();
