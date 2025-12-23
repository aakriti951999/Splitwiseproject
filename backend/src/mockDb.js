/**
 * In-memory mock database for when MongoDB is not available
 * This allows the app to work in demo/offline mode
 */

const mockDb = {
  users: {},
  groups: {},
  expenses: {},
  balances: {},
  
  userIdCounter: 0,
  groupIdCounter: 0,
  expenseIdCounter: 0,
  balanceIdCounter: 0,

  // User operations
  createUser(name, email) {
    const id = `user_${++this.userIdCounter}`;
    const user = {
      _id: id,
      name,
      email,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users[id] = user;
    return { ...user };
  },

  getUser(userId) {
    return this.users[userId] ? { ...this.users[userId] } : null;
  },

  getAllUsers() {
    return Object.values(this.users).map(u => ({ ...u }));
  },

  // Group operations
  createGroup(name, createdBy) {
    const id = `group_${++this.groupIdCounter}`;
    const group = {
      _id: id,
      name,
      createdBy,
      members: [createdBy],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.groups[id] = group;
    return { ...group };
  },

  getGroup(groupId) {
    return this.groups[groupId] ? { ...this.groups[groupId] } : null;
  },

  getGroupsForUser(userId) {
    return Object.values(this.groups)
      .filter(g => g.members.includes(userId))
      .map(g => ({ ...g }));
  },

  addMemberToGroup(groupId, userId) {
    const group = this.groups[groupId];
    if (group && !group.members.includes(userId)) {
      group.members.push(userId);
      group.updatedAt = new Date();
    }
    return group ? { ...group } : null;
  },

  // Expense operations
  createExpense(groupId, paidBy, amount, description, splitType, splits) {
    const id = `expense_${++this.expenseIdCounter}`;
    const expense = {
      _id: id,
      groupId,
      paidBy,
      amount,
      description,
      splitType,
      splits,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.expenses[id] = expense;
    return { ...expense };
  },

  getExpensesForGroup(groupId) {
    return Object.values(this.expenses)
      .filter(e => e.groupId === groupId)
      .map(e => ({ ...e }));
  },

  // Balance operations
  updateBalance(fromUser, toUser, amount) {
    // Skip if user owes themselves
    if (fromUser === toUser) {
      console.log(`[mockDb.updateBalance] Skipping self-balance: ${fromUser} owes themselves`);
      return;
    }
    console.log(`[mockDb.updateBalance] fromUser=${fromUser}, toUser=${toUser}, amount=${amount}`);
    const key = `${fromUser}-${toUser}`;
    const reverseKey = `${toUser}-${fromUser}`;

    const existingBalance = Object.values(this.balances).find(
      b => b.fromUser === fromUser && b.toUser === toUser
    );
    const reverseBalance = Object.values(this.balances).find(
      b => b.fromUser === toUser && b.toUser === fromUser
    );

    if (existingBalance) {
      console.log(`[mockDb.updateBalance] Updating existing balance: ${existingBalance._id}`);
      existingBalance.amount += amount;
      existingBalance.updatedAt = new Date();
    } else if (reverseBalance) {
      console.log(`[mockDb.updateBalance] Found reverse balance, netting: ${reverseBalance._id}`);
      reverseBalance.amount -= amount;
      reverseBalance.updatedAt = new Date();
      if (reverseBalance.amount <= 0) {
        delete this.balances[Object.keys(this.balances).find(k => this.balances[k] === reverseBalance)];
      }
    } else if (amount > 0) {
      const id = `balance_${++this.balanceIdCounter}`;
      const balance = {
        _id: id,
        fromUser,
        toUser,
        amount,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      this.balances[id] = balance;
      console.log(`[mockDb.updateBalance] Created new balance: ${id}. Total balances: ${Object.keys(this.balances).length}`);
    }
  },

  getBalancesForUser(userId) {
    console.log(`[mockDb.getBalancesForUser] userId=${userId}. Total balances in store: ${Object.keys(this.balances).length}`);
    console.log(`[mockDb.getBalancesForUser] All balances:`, JSON.stringify(Object.values(this.balances), null, 2));
    const result = Object.values(this.balances)
      .filter(b => b.fromUser === userId || b.toUser === userId)
      .map(b => ({ ...b }));
    console.log(`[mockDb.getBalancesForUser] Filtered result for ${userId}: ${result.length} items`);
    return result;
  },

  settleBalance(fromUser, toUser, amount) {
    const fromStr = fromUser.toString();
    const toStr = toUser.toString();
    console.log(`[mockDb.settleBalance] Settling: ${fromStr} -> ${toStr} = $${amount}`);
    
    // Find the balance in the store
    const balanceKey = Object.keys(this.balances).find(k => 
      this.balances[k].fromUser === fromStr && 
      this.balances[k].toUser === toStr
    );
    
    if (!balanceKey) {
      console.warn(`[mockDb.settleBalance] Balance not found for ${fromStr} -> ${toStr}`);
      throw new Error('Balance not found');
    }
    
    const balance = this.balances[balanceKey];
    
    if (balance.amount < amount) {
      throw new Error(`Settlement amount ($${amount}) exceeds balance ($${balance.amount})`);
    }
    
    balance.amount -= amount;
    console.log(`[mockDb.settleBalance] Updated balance: ${balanceKey}. New amount: ${balance.amount}`);
    
    if (balance.amount === 0) {
      delete this.balances[balanceKey];
      console.log(`[mockDb.settleBalance] Deleted balance: ${balanceKey} (amount was 0)`);
    }
    
    return balance;
  }
};

module.exports = mockDb;
