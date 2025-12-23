import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * USER APIs
 */
export const createUser = async (name, email) => {
  try {
    const response = await api.post('/users', { name, email });
    return response.data.data;
  } catch (error) {
    console.warn('API createUser failed, using fallback:', error.message);
    // Fallback: create a mock user with UUID-like ID
    const mockUser = {
      _id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      email,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    return mockUser;
  }
};

export const getUser = async (userId) => {
  try {
    const response = await api.get(`/users/${userId}`);
    return response.data.data;
  } catch (error) {
    console.warn('API getUser failed:', error.message);
    // If user ID starts with 'user_', it's a mock user
    if (userId.startsWith('user_') || userId.startsWith('guest_')) {
      return null;
    }
    throw error;
  }
};

export const getAllUsers = async () => {
  try {
    const response = await api.get('/users');
    return response.data.data || [];
  } catch (error) {
    console.warn('API getAllUsers failed, returning empty array:', error.message);
    return [];
  }
};

/**
 * GROUP APIs
 */
export const createGroup = async (name, createdBy) => {
  try {
    const response = await api.post('/groups', { name, createdBy });
    return response.data.data;
  } catch (error) {
    console.warn('API createGroup failed, using fallback:', error.message);
    // Fallback: create a mock group
    const mockGroup = {
      _id: `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      createdBy,
      members: [createdBy],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    return mockGroup;
  }
};

export const getGroup = async (groupId) => {
  try {
    const response = await api.get(`/groups/${groupId}`);
    return response.data.data;
  } catch (error) {
    console.warn('API getGroup failed:', error.message);
    throw error;
  }
};

export const addMemberToGroup = async (groupId, userId) => {
  try {
    const response = await api.post(`/groups/${groupId}/members`, { userId });
    return response.data.data;
  } catch (error) {
    console.warn('API addMemberToGroup failed:', error.message);
    throw error;
  }
};

export const getUserGroups = async (userId) => {
  try {
    const response = await api.get(`/users/${userId}/groups`);
    return response.data.data || [];
  } catch (error) {
    console.warn('API getUserGroups failed, returning empty array:', error.message);
    return [];
  }
};

/**
 * EXPENSE APIs
 */
export const createExpense = async (groupId, paidBy, amount, description, splitType, splitData) => {
  try {
    const response = await api.post(`/groups/${groupId}/expenses`, {
      paidBy,
      amount,
      description,
      splitType,
      splitData
    });
    return response.data.data;
  } catch (error) {
    console.warn('API createExpense failed, using fallback:', error.message);
    // Fallback: create a mock expense
    let splits = [];
    if (splitType === 'EQUAL' && splitData.memberIds) {
      const splitAmount = amount / splitData.memberIds.length;
      splits = splitData.memberIds.map(userId => ({
        userId,
        amount: Math.round(splitAmount * 100) / 100
      }));
    } else if (splitData.splits) {
      splits = splitData.splits;
    }
    
    return {
      _id: `expense_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      groupId,
      paidBy,
      amount,
      description,
      splitType,
      splits,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }
};

export const getGroupExpenses = async (groupId) => {
  try {
    const response = await api.get(`/groups/${groupId}/expenses`);
    return response.data.data || [];
  } catch (error) {
    console.warn('API getGroupExpenses failed, returning empty array:', error.message);
    return [];
  }
};

export const getExpense = async (expenseId) => {
  try {
    const response = await api.get(`/expenses/${expenseId}`);
    return response.data.data;
  } catch (error) {
    console.warn('API getExpense failed:', error.message);
    throw error;
  }
};

/**
 * BALANCE APIs
 */
export const getUserBalances = async (userId) => {
  try {
    const response = await api.get(`/users/${userId}/balances`);
    return response.data.data || { userOwes: [], othersOwe: [] };
  } catch (error) {
    console.warn('API getUserBalances failed, returning empty balances:', error.message);
    return { userOwes: [], othersOwe: [] };
  }
};

export const settleBalance = async (fromUserId, toUserId, amount) => {
  try {
    const response = await api.post('/balances/settle', {
      fromUserId,
      toUserId,
      amount
    });
    return response.data;
  } catch (error) {
    console.warn('API settleBalance failed:', error.message);
    throw error;
  }
};

export const getSimplifiedBalances = async (groupId) => {
  try {
    const response = await api.get(`/balances/simplified/${groupId}`);
    return response.data.data || [];
  } catch (error) {
    console.warn('API getSimplifiedBalances failed, returning empty array:', error.message);
    return [];
  }
};

export default api;
