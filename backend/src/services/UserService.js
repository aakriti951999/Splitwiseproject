const User = require('../models/User');
const mockDb = require('../mockDb');

class UserService {
  /**
   * Create a new user
   */
  async createUser(name, email) {
    try {
      const user = new User({ name, email });
      return await user.save();
    } catch (error) {
      // Fallback to mock database if MongoDB is not available
      console.warn('⚠️ Using mock database for user creation');
      return mockDb.createUser(name, email);
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId) {
    try {
      return await User.findById(userId);
    } catch (error) {
      // Fallback to mock database
      console.warn('⚠️ Using mock database to fetch user');
      return mockDb.getUser(userId);
    }
  }

  /**
   * Get all users
   */
  async getAllUsers() {
    try {
      return await User.find();
    } catch (error) {
      // Fallback to mock database
      console.warn('⚠️ Using mock database to fetch users');
      return mockDb.getAllUsers();
    }
  }
}

module.exports = new UserService();
