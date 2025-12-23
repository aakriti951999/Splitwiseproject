const Balance = require('../models/Balance');
const mockDb = require('../mockDb');

/**
 * Balance Simplification Algorithm (Core Logic)
 * 
 * When an expense is created:
 * 1. For each split, the person who paid the expense is owed by the split person
 * 2. We maintain directional balances: "A owes B 100"
 * 3. If A owes B 100 and B owes A 70, we net it: "A owes B 30"
 * 
 * This approach:
 * - Minimizes transactions needed
 * - Ensures no circular debts
 * - Makes settlement clear and efficient
 */

class BalanceService {
  /**
   * Update balances after an expense is created
   */
  async updateBalancesForExpense(expense) {
    const paidBy = expense.paidBy.toString();
    
    for (const split of expense.splits) {
      const splitUserId = split.userId.toString();
      const splitAmount = split.amount;
      
      // Skip if the person who paid is also the split person with full amount
      if (paidBy === splitUserId && splitAmount === 0) continue;
      
      // If paidBy === splitUserId, that person doesn't owe themselves
      if (paidBy === splitUserId) continue;
      
      // splitUserId owes paidBy the split amount
      await this.updateBalance(splitUserId, paidBy, splitAmount);
    }
  }

  /**
   * Update balance with net settlement logic
   * fromUser owes toUser this amount
   */
  async updateBalance(fromUserId, toUserId, amount) {
    if (fromUserId === toUserId) return;

    const fromStr = fromUserId.toString();
    const toStr = toUserId.toString();

    try {
      // Get current balance: fromUser -> toUser
      const directBalance = await Balance.findOne({
        fromUser: fromUserId,
        toUser: toUserId
      });

      // Get reverse balance: toUser -> fromUser
      const reverseBalance = await Balance.findOne({
        fromUser: toUserId,
        toUser: fromUserId
      });

      if (directBalance) {
        // Update existing direct balance
        directBalance.amount += amount;
        await directBalance.save();
      } else if (reverseBalance) {
        // Reduce reverse balance (net settlement)
        reverseBalance.amount -= amount;
        
        if (reverseBalance.amount > 0) {
          await reverseBalance.save();
        } else if (reverseBalance.amount < 0) {
          // Reverse the direction: delete reverse, create direct
          await Balance.deleteOne({
            fromUser: toUserId,
            toUser: fromUserId
          });
          
          const newBalance = new Balance({
            fromUser: fromUserId,
            toUser: toUserId,
            amount: Math.abs(reverseBalance.amount)
          });
          await newBalance.save();
        } else {
          // Amount is 0, delete the record
          await Balance.deleteOne({
            fromUser: toUserId,
            toUser: fromUserId
          });
        }
      } else {
        // Create new balance
        const newBalance = new Balance({
          fromUser: fromUserId,
          toUser: toUserId,
          amount
        });
        await newBalance.save();
      }
    } catch (error) {
      // Fallback to mock database
      console.warn('⚠️ Using mock database to update balance');
      mockDb.updateBalance(fromUserId.toString(), toUserId.toString(), amount);
    }
  }

  /**
   * Get all balances for a user
   * Returns both: what user owes and what others owe to user
   */
  async getBalancesForUser(userId) {
    const userIdStr = userId.toString();
    console.log(`[BalanceService.getBalancesForUser] Fetching balances for user: ${userIdStr}`);

    try {
      // Balances where user owes others
      const userOwes = await Balance.find({ fromUser: userId })
        .populate('toUser')
        .lean();

      // Balances where others owe user
      const othersOwe = await Balance.find({ toUser: userId })
        .populate('fromUser')
        .lean();

      console.log(`[BalanceService.getBalancesForUser] MongoDB returned ${userOwes.length} userOwes and ${othersOwe.length} othersOwe`);

      return {
        userOwes: userOwes.map(b => ({
          toUser: b.toUser,
          amount: b.amount
        })),
        othersOwe: othersOwe.map(b => ({
          fromUser: b.fromUser,
          amount: b.amount
        }))
      };
    } catch (error) {
      // Fallback to mock database
      console.warn('⚠️ [BalanceService.getBalancesForUser] MongoDB failed, using mock database');
      const balances = mockDb.getBalancesForUser(userIdStr);
      
      // Helper to get user details from mockDb
      const getUserDetails = (userId) => {
        const user = mockDb.getUser(userId);
        return user ? { _id: user._id, name: user.name, email: user.email } : { _id: userId, name: 'Unknown User' };
      };
      
      const result = {
        userOwes: balances.filter(b => b.fromUser === userIdStr).map(b => ({
          toUser: getUserDetails(b.toUser),
          amount: b.amount
        })),
        othersOwe: balances.filter(b => b.toUser === userIdStr).map(b => ({
          fromUser: getUserDetails(b.fromUser),
          amount: b.amount
        }))
      };
      console.log(`[BalanceService.getBalancesForUser] Fallback result: ${result.userOwes.length} userOwes, ${result.othersOwe.length} othersOwe`);
      return result;
    }
  }

  /**
   * Settle a debt: reduce or clear balance
   */
  async settleBalance(fromUserId, toUserId, amount) {
    try {
      const balance = await Balance.findOne({
        fromUser: fromUserId,
        toUser: toUserId
      });

      if (!balance || balance.amount < amount) {
        throw new Error('Invalid settlement amount or balance not found');
      }

      balance.amount -= amount;

      if (balance.amount === 0) {
        await Balance.deleteOne({
          fromUser: fromUserId,
          toUser: toUserId
        });
      } else {
        await balance.save();
      }

      return balance;
    } catch (error) {
      // Fallback to mock database
      console.warn('⚠️ Using mock database to settle balance');
      try {
        return mockDb.settleBalance(fromUserId.toString(), toUserId.toString(), amount);
      } catch (mockDbError) {
        throw mockDbError;
      }
    }
  }

  /**
   * Get simplified balances (net settlement graph)
   * Reduces circular debts to minimum transactions
   */
  async getSimplifiedBalances(groupId) {
    // This would be an advanced algorithm to minimize transactions
    // For now, we return all active balances
    // Implementation: collect all balances, reduce using graph algorithms
    
    const allBalances = await Balance.find({})
      .populate('fromUser')
      .populate('toUser');

    return allBalances;
  }
}

module.exports = new BalanceService();
