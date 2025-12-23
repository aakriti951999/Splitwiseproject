const Group = require('../models/Group');
const mockDb = require('../mockDb');

class GroupService {
  /**
   * Create a new group
   */
  async createGroup(name, createdBy) {
    try {
      const group = new Group({
        name,
        createdBy,
        members: [createdBy] // Creator is automatically added as member
      });
      return await group.save();
    } catch (error) {
      // Fallback to mock database
      console.warn('⚠️ Using mock database for group creation');
      return mockDb.createGroup(name, createdBy);
    }
  }

  /**
   * Get group by ID with populated members
   */
  async getGroupById(groupId) {
    try {
      return await Group.findById(groupId).populate('createdBy').populate('members');
    } catch (error) {
      // Fallback to mock database
      console.warn('⚠️ Using mock database to fetch group');
      return mockDb.getGroup(groupId);
    }
  }

  /**
   * Add member to group
   */
  async addMemberToGroup(groupId, userId) {
    try {
      const group = await Group.findById(groupId);
      if (!group) {
        throw new Error('Group not found');
      }
      
      // Avoid duplicate members
      if (!group.members.includes(userId)) {
        group.members.push(userId);
        await group.save();
      }
      
      return group;
    } catch (error) {
      // Fallback to mock database
      console.warn('⚠️ Using mock database to add member to group');
      const result = mockDb.addMemberToGroup(groupId, userId);
      if (!result) {
        throw new Error('Group not found');
      }
      return result;
    }
  }

  /**
   * Get all groups for a user (where user is a member)
   */
  async getGroupsForUser(userId) {
    try {
      return await Group.find({ members: userId }).populate('createdBy').populate('members');
    } catch (error) {
      // Fallback to mock database
      console.warn('⚠️ Using mock database to fetch user groups');
      return mockDb.getGroupsForUser(userId);
    }
  }
}

module.exports = new GroupService();
