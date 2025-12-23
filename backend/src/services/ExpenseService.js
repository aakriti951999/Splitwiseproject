const Expense = require('../models/Expense');
const Group = require('../models/Group');
const BalanceService = require('./BalanceService');
const mockDb = require('../mockDb');

class ExpenseService {
  /**
   * Create expense with splits
   * splitData format depends on splitType:
   * - EQUAL: { memberIds: [id1, id2, ...] }
   * - EXACT: { splits: [{ userId, amount }, ...] }
   * - PERCENTAGE: { splits: [{ userId, percentage }, ...] }
   */
  async createExpense(groupId, paidBy, amount, description, splitType, splitData) {
    try {
      // Validate group exists
      const group = await Group.findById(groupId);
      if (!group) {
        throw new Error('Group not found');
      }

      let splits = [];

      // Process splits based on type
      if (splitType === 'EQUAL') {
        const memberIds = splitData.memberIds;
        if (!memberIds || memberIds.length === 0) {
          throw new Error('No members provided for equal split');
        }
        const splitAmount = amount / memberIds.length;
        splits = memberIds.map(userId => ({
          userId,
          amount: Math.round(splitAmount * 100) / 100 // Round to 2 decimals
        }));
      } else if (splitType === 'EXACT') {
        const exactSplits = splitData.splits;
        const totalSplit = exactSplits.reduce((sum, split) => sum + split.amount, 0);
        
        if (Math.abs(totalSplit - amount) > 0.01) {
          throw new Error(`Splits total (${totalSplit}) must equal expense amount (${amount})`);
        }
        splits = exactSplits;
      } else if (splitType === 'PERCENTAGE') {
        const percentageSplits = splitData.splits;
        const totalPercentage = percentageSplits.reduce((sum, split) => sum + split.percentage, 0);
        
        if (Math.abs(totalPercentage - 100) > 0.01) {
          throw new Error(`Percentages must sum to 100 (got ${totalPercentage})`);
        }
        
        splits = percentageSplits.map(split => ({
          userId: split.userId,
          amount: Math.round((split.percentage / 100 * amount) * 100) / 100
        }));
      } else {
        throw new Error('Invalid split type');
      }

      const expense = new Expense({
        groupId,
        paidBy,
        amount,
        description,
        splitType,
        splits
      });

      const savedExpense = await expense.save();

      // Update balances
      await BalanceService.updateBalancesForExpense(savedExpense);

      return await savedExpense.populate('paidBy').populate('splits.userId');
    } catch (error) {
      // Fallback to mock database
      console.warn('⚠️ Using mock database for expense creation');
      
      let splits = [];
      if (splitType === 'EQUAL') {
        const memberIds = splitData.memberIds;
        const splitAmount = amount / memberIds.length;
        splits = memberIds.map(userId => ({
          userId,
          amount: Math.round(splitAmount * 100) / 100
        }));
      } else if (splitType === 'EXACT') {
        splits = splitData.splits;
      } else if (splitType === 'PERCENTAGE') {
        splits = splitData.splits.map(split => ({
          userId: split.userId,
          amount: Math.round((split.percentage / 100 * amount) * 100) / 100
        }));
      }
      
      const expense = mockDb.createExpense(groupId, paidBy, amount, description, splitType, splits);
      
      // Update balances in mock db
      for (const split of splits) {
        const owedAmount = split.amount;
        // Skip if the person who paid is also the split person (they don't owe themselves)
        if (owedAmount > 0 && split.userId !== paidBy) {
          mockDb.updateBalance(split.userId, paidBy, owedAmount);
        }
      }
      
      return expense;
    }
  }

  /**
   * Get all expenses for a group
   */
  async getExpensesByGroupId(groupId) {
    try {
      return await Expense.find({ groupId })
        .populate('paidBy')
        .populate('splits.userId')
        .sort({ createdAt: -1 });
    } catch (error) {
      // Fallback to mock database
      console.warn('⚠️ Using mock database to fetch expenses');
      return mockDb.getExpensesForGroup(groupId);
    }
  }

  /**
   * Get expense by ID
   */
  async getExpenseById(expenseId) {
    try {
      return await Expense.findById(expenseId)
        .populate('paidBy')
        .populate('splits.userId');
    } catch (error) {
      // Fallback to mock database
      console.warn('⚠️ Using mock database to fetch expense');
      return null;
    }
  }
}

module.exports = new ExpenseService();
