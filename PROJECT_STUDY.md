# Split-wise Project Study & Analysis

## Project Overview

**Split-wise** is a full-stack expense-sharing application that allows groups to manage shared expenses and automatically calculate who owes whom.

### Tech Stack
- **Backend**: Node.js + Express.js + MongoDB (with mock DB fallback)
- **Frontend**: React 18 + React Router v6 + Tailwind CSS
- **Database**: MongoDB + Mongoose ODM (with in-memory fallback)

---

## Architecture

### Backend Structure
```
backend/src/
├── models/           # MongoDB schemas (User, Group, Expense, Balance)
├── controllers/      # API request handlers with validation
├── services/         # Business logic layer (User, Group, Expense, Balance services)
├── routes/           # API endpoint definitions
├── middleware/       # Error handling, request logging
├── utils/            # Response formatting, validators, logger
├── mockDb.js         # In-memory fallback database
└── index.js          # Express app initialization
```

### Frontend Structure
```
frontend/src/
├── pages/            # GroupsPage, BalancesPage, GroupDetailsPage
├── components/       # Reusable components (AddExpenseForm, BalanceCard, SettleForm, etc.)
├── services/         # api.js - Axios HTTP client with fallback logic
├── App.jsx           # Main routing component
└── index.js          # React entry point
```

---

## Key Features

### 1. **Expense Management**
- Create expenses with three split types:
  - **EQUAL**: Divide amount equally among members
  - **EXACT**: Specify exact amounts for each person
  - **PERCENTAGE**: Distribute by percentage
- Store expenses with full split details
- Automatic balance calculation after expense creation

### 2. **Balance Tracking**
- Track who owes whom with directional balances
- `Balance` schema: `{ fromUser, toUser, amount }`
- Two views:
  - `userOwes`: Balances where user is the debtor
  - `othersOwe`: Balances where user is owed money

### 3. **Balance Settlement Algorithm**
- **Directional Netting**: If A owes B $100 and B owes A $50, net to A owes B $50
- Minimal transaction approach to reduce number of payments
- Settlement endpoint: `/api/balances/settle` (POST)

### 4. **Resilience**
- Try MongoDB first, fallback to in-memory mock database
- Frontend has fallback for API failures
- Graceful degradation without data loss

---

## API Endpoints

### Users
- `POST /api/users` - Create user
- `GET /api/users` - Get all users
- `GET /api/users/:userId` - Get single user
- `GET /api/users/:userId/groups` - Get user's groups
- `GET /api/users/:userId/balances` - **Get user's balances** (The issue we fixed)

### Groups
- `POST /api/groups` - Create group
- `GET /api/groups/:groupId` - Get group details
- `POST /api/groups/:groupId/members` - Add member to group
- `POST /api/groups/:groupId/expenses` - Create expense
- `GET /api/groups/:groupId/expenses` - Get group expenses

### Balances
- `GET /api/balances/user/:userId` - Get balances
- `POST /api/balances/settle` - Settle a debt

---

## Critical Issue Found & Fixed

### **The Balance Display Bug**

**Symptoms:**
- Balances page shows "Retrieved 0 balances"
- Settlement endpoint works correctly (confirming balances ARE created)
- Paradox: Settlement finds balances but getBalancesForUser returns empty

### **Root Cause**
The issue was in `backend/src/services/BalanceService.js` line 145-152:

**Original Code (BROKEN):**
```javascript
userOwes: balances.filter(b => b.fromUser === userIdStr).map(b => ({
  toUser: { _id: b.toUser },  // ❌ Only has _id, missing name!
  amount: b.amount
}))
```

**Problem:**
- When using mockDb fallback, the code returned only `{ _id: userId }`
- Frontend component `BalanceCard.jsx` tries to access `toUser.name`
- Result: No user names, but no error either (graceful degradation to "Unknown")

### **The Fix**
Added a helper function to fetch complete user details from mockDb:

```javascript
// Helper to get user details from mockDb
const getUserDetails = (userId) => {
  const user = mockDb.getUser(userId);
  return user ? { _id: user._id, name: user.name, email: user.email } : { _id: userId, name: 'Unknown User' };
};

userOwes: balances.filter(b => b.fromUser === userIdStr).map(b => ({
  toUser: getUserDetails(b.toUser),  // ✅ Full user object with name
  amount: b.amount
}))
```

**Changes Made:**
- File: `backend/src/services/BalanceService.js`
- Function: `getBalancesForUser()` (fallback path)
- Applied to both `userOwes` and `othersOwe` mappings

---

## How Balances Work

### Expense Creation Flow
1. User creates expense with amount and splits
2. `ExpenseService.createExpense()` is called
3. For each split:
   ```javascript
   mockDb.updateBalance(split.userId, paidBy, owedAmount)
   // Creates balance: fromUser (debtor) → toUser (creditor)
   ```
4. `BalanceService.updateBalancesForExpense()` applies netting logic

### Balance Query Flow
1. Frontend calls `GET /api/users/:userId/balances`
2. `BalanceController.getBalancesForUser()` receives request
3. `BalanceService.getBalancesForUser(userId)` processes:
   - Try MongoDB: Query balances where fromUser or toUser = userId
   - Fallback: Query mockDb and map to correct format
4. Returns: `{ userOwes: [...], othersOwe: [...] }`
5. Frontend renders BalanceCard components with user names

---

## Current Status

### ✅ Completed
- Complete CRUD for Users, Groups, Expenses, Balances
- Balance calculation algorithm with netting
- Settlement functionality
- Error handling and logging
- Both frontend and backend running
- Mock database fallback system

### 🔧 Fixed in This Session
- **Balance Display Bug**: Fixed fallback to include full user objects
- Now balances will display with user names when using mockDb

### 📋 Remaining Considerations
- Should test to confirm UI now shows balance details correctly
- May need similar fixes in other services' fallback paths
- Consider adding more comprehensive logging for production debugging

---

## File Locations of Changes

### Modified Files
- `backend/src/services/BalanceService.js` - Lines 140-164
  - Added `getUserDetails()` helper function
  - Updated `userOwes` and `othersOwe` mappings to fetch full user objects

### Key Related Files (for reference)
- `backend/src/mockDb.js` - Mock database implementation
- `backend/src/controllers/BalanceController.js` - API handler
- `frontend/src/pages/BalancesPage.jsx` - UI page
- `frontend/src/components/BalanceCard.jsx` - Display component

---

## Next Steps

1. **Test the fix**:
   - Start backend: `cd backend && node src/index.js`
   - Start frontend: `cd frontend && npm start`
   - Create a test group with members
   - Create an expense with equal splits
   - Navigate to Balances page
   - Verify balances display with user names

2. **Potential follow-ups**:
   - Check other services' fallback paths for similar issues
   - Add more detailed logging for debugging
   - Consider adding data persistence for mockDb (localStorage)
   - Add unit tests for balance calculations

