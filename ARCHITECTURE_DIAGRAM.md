# Split-wise Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React 18)                          │
│                      http://localhost:3000                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  │
│  │  LoginPage       │  │  GroupsPage      │  │  BalancesPage    │  │
│  │  (Auth)          │  │  (Groups List)   │  │  (See Balances)  │  │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘  │
│          │                      │                      │              │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │              GroupDetailsPage (Main View)                    │   │
│  │  ├─ Group Info                                              │   │
│  │  ├─ Members List                                            │   │
│  │  ├─ Add Expense Form  ← AddExpenseForm Component            │   │
│  │  └─ Expenses List     ← ExpenseList Component              │   │
│  └──────────────────────────────────────────────────────────────┘   │
│          │                                                            │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                  api.js (Axios Client)                       │   │
│  │  Handles all HTTP requests with error fallback              │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                              │                                       │
└──────────────────────────────┼───────────────────────────────────────┘
                               │
                    HTTP Requests (JSON)
                               │
┌──────────────────────────────┼───────────────────────────────────────┐
│                              ▼                                        │
│                    BACKEND (Express.js)                              │
│                 http://localhost:5000/api                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Routes Layer (Request Routing)                              │   │
│  │  ├─ /users       → UserRoutes                               │   │
│  │  ├─ /groups      → GroupRoutes                              │   │
│  │  ├─ /expenses    → ExpenseRoutes                            │   │
│  │  └─ /balances    → BalanceRoutes                            │   │
│  └─────────────────────────────────────────────────────────────┘   │
│              │                                                       │
│              ▼                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Controllers Layer (Request Handling + Validation)           │   │
│  │  ├─ UserController                                          │   │
│  │  ├─ GroupController                                         │   │
│  │  ├─ ExpenseController                                       │   │
│  │  └─ BalanceController  ← FIXED: Now properly formats data   │   │
│  └─────────────────────────────────────────────────────────────┘   │
│              │                                                       │
│              ▼                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Services Layer (Business Logic)  ← THE FIX APPLIED HERE!  │   │
│  │  ├─ UserService                                             │   │
│  │  ├─ GroupService                                            │   │
│  │  ├─ ExpenseService                                          │   │
│  │  │  └─ Creates balances for each split                     │   │
│  │  └─ BalanceService                                          │   │
│  │     ├─ Calculates balances                                 │   │
│  │     ├─ Applies netting algorithm                           │   │
│  │     ├─ Returns formatted data (MongoDB path)               │   │
│  │     └─ Returns formatted data (MockDB path) ← FIXED HERE!  │   │
│  └─────────────────────────────────────────────────────────────┘   │
│              │                                                       │
│              ▼                                                       │
│  ┌──────────────────────────┬──────────────────────────────────┐   │
│  │   Try MongoDB First      │   Fallback to MockDB            │   │
│  │  ┌────────────────────┐  │  ┌──────────────────────────┐   │   │
│  │  │ Mongoose Models    │  │  │ mockDb.js               │   │   │
│  │  │ ├─ User            │  │  │ ├─ users = {}            │   │   │
│  │  │ ├─ Group           │  │  │ ├─ groups = {}           │   │   │
│  │  │ ├─ Expense         │  │  │ ├─ expenses = {}         │   │   │
│  │  │ └─ Balance         │  │  │ └─ balances = {}         │   │   │
│  │  │                    │  │  │                          │   │   │
│  │  │ Methods:           │  │  │ Methods:                 │   │   │
│  │  │ - find()           │  │  │ - getUser()              │   │   │
│  │  │ - findById()       │  │  │ - getBalances()          │   │   │
│  │  │ - save()           │  │  │ - updateBalance()        │   │   │
│  │  │ - delete()         │  │  │ - createExpense()        │   │   │
│  │  └────────────────────┘  │  └──────────────────────────┘   │   │
│  │           │              │           │                      │   │
│  │           ▼              │           ▼                      │   │
│  │      MongoDB             │    In-Memory JS Object          │   │
│  │   (localhost:27017)      │    (App Runtime)                │   │
│  └──────────────────────────┴──────────────────────────────────┘   │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow: Creating an Expense

```
Frontend: User clicks "Add Expense"
                 │
                 ▼
[AddExpenseForm Component]
- User fills: amount, paidBy, splitType, members
- Validates form
                 │
                 ▼
[api.js - createExpense()]
POST /api/groups/:groupId/expenses
                 │
                 ▼
[Backend - ExpenseController.createExpense()]
- Validates input
                 │
                 ▼
[ExpenseService.createExpense()]
- Processes splits based on type
- Tries MongoDB save
  │
  ├─ Success? → [BalanceService.updateBalancesForExpense()]
  │            └─ For each split → [BalanceService.updateBalance()]
  │                              └─ MongoDB: Creates/updates Balance docs
  │
  └─ Error? → Fallback to mockDb
             └─ mockDb.createExpense()
             └─ mockDb.updateBalance() ← Stores in memory
                                        ← NOW RETURNS FULL USER OBJECTS!
                 │
                 ▼
[Response sent to frontend]
{
  success: true,
  data: {
    _id: "expense_1",
    groupId: "group_1",
    paidBy: { _id, name, email },
    amount: 300,
    splits: [
      { userId: { _id, name }, amount: 100 },
      ...
    ]
  }
}
```

## Data Flow: Viewing Balances

```
Frontend: User navigates to BalancesPage
                 │
                 ▼
[BalancesPage.jsx]
useEffect() → loadBalances()
                 │
                 ▼
[api.js - getUserBalances()]
GET /api/users/:userId/balances
                 │
                 ▼
[Backend - BalanceController.getBalancesForUser()]
- Validates userId
                 │
                 ▼
[BalanceService.getBalancesForUser(userId)]
- Tries MongoDB query
  │
  ├─ Success? → Balance.find() with .populate()
  │            └─ Returns: { userOwes: [...], othersOwe: [...] }
  │                       (with full user objects)
  │
  └─ Error? → Fallback to mockDb
             │
             ├─ mockDb.getBalancesForUser()
             │  └─ Returns all balances for user
             │
             ├─ For each balance:
             │  ├─ mockDb.getUser(fromUserId) ← FIX: Get full user
             │  ├─ mockDb.getUser(toUserId)   ← FIX: Get full user
             │  └─ Format with complete user objects
             │
             └─ Returns: { userOwes: [...], othersOwe: [...] }
                        (NOW WITH FULL USER OBJECTS!)
                 │
                 ▼
[Response sent to frontend]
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
                 │
                 ▼
[Frontend renders BalanceCard components]
- For each balance in userOwes:
  └─ Shows: "You owe {toUser.name} ${amount}"
  
- For each balance in othersOwe:
  └─ Shows: "{fromUser.name} owes you ${amount}"
```

## Balance Netting Algorithm

```
Scenario: A paid for lunch ($300 split 3 ways)
         Later: B paid for pizza ($100 split 2 ways)

Step 1: After Lunch
        A owes X: $100
        B owes X: $100
        C owes X: $100

Step 2: When B pays for pizza ($100 for A and B)
        A's share: $50
        B's share: $50

Step 3: System checks:
        - B owes X: $100 (from lunch)
        - A owes B: $50 (from pizza)
        
        Can we net these?
        YES! Apply netting:
        
        B owes X: $100
        minus
        A owes B: $50
        and A also owes X: $100
        
        Net result:
        A owes X: $50   (was $100, reduced by $50 from pizza)
        B owes X: $50   (was $100, reduced by $50 from pizza)
        C owes X: $100  (unchanged)

This reduces the number of transactions needed for settlement!
Instead of: 3 payments → 3 payments (after netting)
          (same amount but direction changes)
```

## Class Hierarchy

```
Controllers (Handle HTTP Requests)
├─ UserController
│  └─ createUser(req, res)
│  └─ getUser(req, res)
│  └─ getGroupsForUser(req, res)
│
├─ GroupController
│  └─ createGroup(req, res)
│  └─ getGroupById(req, res)
│  └─ addMemberToGroup(req, res)
│
├─ ExpenseController
│  └─ createExpense(req, res)
│  └─ getGroupExpenses(req, res)
│
└─ BalanceController
   └─ getBalancesForUser(req, res)  ← Fixed to return full user objects
   └─ settleBalance(req, res)

           ↓ (depends on)

Services (Business Logic)
├─ UserService
│  └─ createUser()
│  └─ getUser()
│
├─ GroupService
│  └─ createGroup()
│  └─ addMember()
│
├─ ExpenseService
│  └─ createExpense()
│     └─ calls: BalanceService.updateBalancesForExpense()
│
└─ BalanceService
   ├─ updateBalancesForExpense()
   │  ├─ MongoDB path: Creates Balance documents
   │  └─ MockDB path: Calls mockDb.updateBalance()
   │
   ├─ getBalancesForUser()  ← THE FIX IS HERE
   │  ├─ MongoDB path: Returns populated Balance docs
   │  └─ MockDB path: Returns mockDb.getBalancesForUser()
   │                 NOW WITH: getUserDetails() helper
   │
   └─ settleBalance()
      └─ Reduces balance amount and deletes if zero

           ↓ (depends on)

Models / Data Stores
├─ Mongoose Models (MongoDB)
│  ├─ User
│  ├─ Group
│  ├─ Expense
│  └─ Balance
│
└─ mockDb.js (In-Memory Fallback)
   ├─ users = {}
   ├─ groups = {}
   ├─ expenses = {}
   └─ balances = {}
```

## Error Handling Flow

```
Request comes in
      │
      ▼
[Middleware: requestLogger]
└─ Logs request path and method

      │
      ▼
[Routes]
└─ Routes to appropriate controller

      │
      ▼
[Controller: Validation]
- Check required fields
- Check field types
- Return validation error if fails

      │
      ▼
[Service: Try Primary (MongoDB)]
- Attempt operation
- If success: Return data
- If error: Fall through to catch block

      │
      ├─ MongoDB Success? ─ YES ─→ [Format Response] ─→ [Send to Frontend]
      │
      └─ MongoDB Error? ─ YES ─→ [Fallback to MockDB]
                                      │
                                      ├─ Success? ─ YES ─→ [Format Response] ─→ [Send to Frontend]
                                      │
                                      └─ Error? ─ YES ─→ [Error Handler Middleware]
                                                                │
                                                                ▼
                                                        [log error]
                                                        [return error response]
                                                        [send to frontend]

[Frontend Error Handler in api.js]
- Check if error is fallback
- Maybe show user-friendly message
- Or retry logic
```

