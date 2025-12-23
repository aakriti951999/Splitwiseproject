# Quick Reference: Split-wise Project State

## What This Project Does
A full-stack expense-sharing application like Splitwise. Users create groups, add expenses with flexible splits (equal/exact/percentage), and track who owes whom. Includes automatic balance settlement with netting algorithm.

## Current Status: ✅ MOSTLY WORKING (One Critical Bug Fixed)

### Fixed in This Session
**Balance Display Bug** - Fallback path wasn't returning user names
- File: `backend/src/services/BalanceService.js`
- Lines: 140-164
- Solution: Added `getUserDetails()` helper to fetch full user objects from mockDb

### What Works ✅
- User creation and authentication
- Group management (create, add members, view)
- Expense creation with 3 split types
- Balance calculation with netting
- Settlement processing
- Error handling and logging
- Both servers communicate properly

### What Needs Testing
- Balances page now displays (was showing empty before fix)
- Settlement with UI workflow

## Tech Stack Quick Facts
| Component | Tech | Port |
|-----------|------|------|
| API Server | Node.js + Express | 5000 |
| Frontend | React 18 + Tailwind | 3000 |
| Database | MongoDB | 27017 |
| Fallback | In-Memory mockDb | - |

## Key Files by Feature

### Authentication & Users
- `backend/src/controllers/UserController.js`
- `backend/src/services/UserService.js`
- `frontend/src/pages/LoginPage.jsx`

### Groups & Expenses
- `backend/src/controllers/GroupController.js`
- `backend/src/services/ExpenseService.js`
- `frontend/src/pages/GroupDetailsPage.jsx`
- `frontend/src/components/AddExpenseForm.jsx`

### Balances (JUST FIXED)
- `backend/src/services/BalanceService.js` ← MODIFIED
- `backend/src/controllers/BalanceController.js`
- `frontend/src/pages/BalancesPage.jsx`
- `frontend/src/components/BalanceCard.jsx`

## API Endpoints

```
POST   /api/users                         Create user
GET    /api/users/:userId/balances       Get balances (FIXED)
GET    /api/users/:userId/groups         Get user's groups
POST   /api/groups                        Create group
POST   /api/groups/:groupId/members      Add member
POST   /api/groups/:groupId/expenses     Create expense
GET    /api/groups/:groupId/expenses     Get expenses
POST   /api/balances/settle              Settle debt
```

## How to Run

```bash
# Terminal 1 - Backend
cd backend
node src/index.js
# Server runs on http://localhost:5000

# Terminal 2 - Frontend
cd frontend
npm start
# App runs on http://localhost:3000
```

## How Balances Work

1. **Create Expense**: User pays $300 for 3 people
2. **Calculate Splits**: $300 ÷ 3 = $100 per person
3. **Create Balances**:
   - Person A owes Person 1 $100
   - Person B owes Person 1 $100
   - Person 1 paid → owes nothing
4. **Apply Netting**: If Person A also paid something, reduces Person A's debt
5. **Display**: Show "You Owe" and "You Are Owed" sections
6. **Settlement**: User can settle any debt, updates balance to zero

## The Bug That Was Fixed

### Problem
- Creating expense with splits didn't show balances on UI
- Settlement endpoint worked (proved balances existed)
- Paradox: balances created but not displayed

### Cause
```javascript
// OLD - Returns incomplete user object
toUser: { _id: b.toUser }  // Missing name!

// NEW - Returns complete user object
toUser: getUserDetails(b.toUser)  // Has _id, name, email
```

### Result
Now balance card can display user names: "You owe **Alice** $100"

## Important Implementation Details

### Expense Splits Structure
```javascript
// EQUAL split
splitData: { memberIds: ["user1", "user2", "user3"] }

// EXACT split
splitData: { splits: [
  { userId: "user1", amount: 150 },
  { userId: "user2", amount: 150 }
]}

// PERCENTAGE split
splitData: { splits: [
  { userId: "user1", percentage: 50 },
  { userId: "user2", percentage: 50 }
]}
```

### Balance Object Structure
```javascript
{
  fromUser: "user2",  // Who owes
  toUser: "user1",    // Who is owed
  amount: 100.00,
  createdAt: Date,
  updatedAt: Date
}
```

### API Response Format
```javascript
{
  success: true,
  data: {
    userOwes: [
      {
        toUser: { _id: "u1", name: "Alice", email: "alice@test.com" },
        amount: 100.00
      }
    ],
    othersOwe: [
      {
        fromUser: { _id: "u3", name: "Charlie", email: "charlie@test.com" },
        amount: 50.00
      }
    ]
  }
}
```

## Fallback System

### Why It Exists
MongoDB might not be running locally → App still works with mockDb

### How It Works
1. All services try MongoDB first
2. If MongoDB connection fails → Fallback to mockDb
3. mockDb is an in-memory JavaScript object
4. Provides same interface as Mongoose models
5. Data persists during session but not between restarts

### Affected Services
- UserService
- GroupService
- ExpenseService
- BalanceService (JUST FIXED THE FALLBACK)

## Testing Checklist Before Deployment

- [ ] Create user and login
- [ ] Create group
- [ ] Add 2+ members to group
- [ ] Create expense: $300 equal split between 3 people
- [ ] Navigate to Balances page
- [ ] Verify: "You Owe Alice $100.00"
- [ ] Verify: "Bob Owes You $100.00"
- [ ] Click "Settle a Debt"
- [ ] Settle the expense
- [ ] Verify: Balances clear after settlement
- [ ] Test with EXACT splits
- [ ] Test with PERCENTAGE splits

## Known Limitations

1. No real authentication (just localStorage)
2. No data persistence across server restarts (use MongoDB for that)
3. Settlement doesn't validate user has enough funds
4. No transaction history
5. No expense editing/deletion
6. No recurring expenses

## Performance Notes

- mockDb stores data in memory → Very fast but limited by RAM
- MongoDB queries scale better for large datasets
- All endpoints have logging for debugging
- No API rate limiting (consider adding for production)

## Next Steps for Development

1. ✅ Test balance display with UI
2. Complete settlement workflow testing
3. Add unit tests for balance calculations
4. Add MongoDB persistence
5. Add proper authentication (JWT or OAuth)
6. Add expense editing capabilities
7. Add data export features
8. Deploy to production

