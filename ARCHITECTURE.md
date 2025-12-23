# System Architecture & Data Flow Diagrams

## High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT BROWSER                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    React Application                     │  │
│  │  - Dashboard (Groups view)                              │  │
│  │  - GroupPage (Expenses & Members)                       │  │
│  │  - BalancesPage (Balance tracking)                      │  │
│  │                                                           │  │
│  │  Components:                                            │  │
│  │  ├─ Navbar                                              │  │
│  │  ├─ GroupCard                                           │  │
│  │  ├─ ExpenseList                                         │  │
│  │  ├─ AddExpenseForm                                      │  │
│  │  ├─ BalanceCard                                         │  │
│  │  └─ SettleForm                                          │  │
│  │                                                           │  │
│  │  State: Hooks (useState, useEffect)                    │  │
│  │  Styling: Tailwind CSS                                 │  │
│  │  Routing: React Router v6                              │  │
│  └──────────────────────────────────────────────────────────┘  │
│                           ▲                                      │
│                           │                                      │
│                    HTTP/REST/JSON                              │
│                 (Axios API Client)                             │
│                           │                                      │
│                           ▼                                      │
│                   Port 3000 (localhost)                         │
└─────────────────────────────────────────────────────────────────┘

                              │
                              │ HTTP REST API Calls
                              │ (Axios)
                              ▼

┌─────────────────────────────────────────────────────────────────┐
│                    EXPRESS.JS SERVER                             │
│                      Port 5000                                   │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    Request Handler                       │  │
│  │                                                           │  │
│  │  Express Routing:                                        │  │
│  │  ├─ GET/POST /api/users                                 │  │
│  │  ├─ GET/POST /api/groups                                │  │
│  │  ├─ POST /api/groups/:id/members                        │  │
│  │  ├─ GET/POST /api/expenses/:groupId/expenses            │  │
│  │  ├─ GET /api/balances/user/:userId                      │  │
│  │  └─ POST /api/balances/settle                           │  │
│  │                                                           │  │
│  │  Controllers (HTTP Logic):                              │  │
│  │  ├─ UserController                                      │  │
│  │  ├─ GroupController                                     │  │
│  │  ├─ ExpenseController                                   │  │
│  │  └─ BalanceController                                   │  │
│  │                                                           │  │
│  │  Middleware:                                            │  │
│  │  ├─ express.json()                                      │  │
│  │  ├─ cors()                                              │  │
│  │  └─ errorHandler                                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                           ▲                                      │
│                           │                                      │
│                   Business Logic Layer                         │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Services (Business Logic)                   │  │
│  │                                                           │  │
│  │  UserService:                                            │  │
│  │  ├─ createUser(name, email)                             │  │
│  │  ├─ getUserById(userId)                                 │  │
│  │  └─ getAllUsers()                                       │  │
│  │                                                           │  │
│  │  GroupService:                                           │  │
│  │  ├─ createGroup(name, createdBy)                        │  │
│  │  ├─ addMemberToGroup(groupId, userId)                   │  │
│  │  └─ getGroupsForUser(userId)                            │  │
│  │                                                           │  │
│  │  ExpenseService:                                         │  │
│  │  ├─ createExpense() → calculates splits                 │  │
│  │  ├─ Handles 3 split types:                              │  │
│  │  │  ├─ EQUAL (divide equally)                           │  │
│  │  │  ├─ EXACT (specify per person)                       │  │
│  │  │  └─ PERCENTAGE (specify percent)                     │  │
│  │  └─ Calls BalanceService.updateBalances()              │  │
│  │                                                           │  │
│  │  BalanceService: ⭐ CORE ALGORITHM                       │  │
│  │  ├─ updateBalance(fromUser, toUser, amount)             │  │
│  │  ├─ Implements Net Settlement:                          │  │
│  │  │  ├─ Check forward balance (A→B)                      │  │
│  │  │  ├─ Check reverse balance (B→A)                      │  │
│  │  │  └─ Apply netting logic                              │  │
│  │  ├─ getBalancesForUser(userId)                          │  │
│  │  └─ settleBalance(fromUser, toUser, amount)             │  │
│  │                                                           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                           ▲                                      │
│                           │                                      │
│                    Mongoose ODM Layer                           │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              MongoDB Schemas                             │  │
│  │                                                           │  │
│  │  User Schema:                                            │  │
│  │  ├─ _id (ObjectId)                                      │  │
│  │  ├─ name (String)                                       │  │
│  │  ├─ email (String, unique)                              │  │
│  │  └─ timestamps                                           │  │
│  │                                                           │  │
│  │  Group Schema:                                           │  │
│  │  ├─ _id (ObjectId)                                      │  │
│  │  ├─ name (String)                                       │  │
│  │  ├─ createdBy (ref: User)                               │  │
│  │  ├─ members: [ref: User]                                │  │
│  │  └─ timestamps                                           │  │
│  │                                                           │  │
│  │  Expense Schema:                                         │  │
│  │  ├─ _id (ObjectId)                                      │  │
│  │  ├─ groupId (ref: Group)                                │  │
│  │  ├─ paidBy (ref: User)                                  │  │
│  │  ├─ amount (Number)                                     │  │
│  │  ├─ description (String)                                │  │
│  │  ├─ splitType (EQUAL|EXACT|PERCENTAGE)                  │  │
│  │  ├─ splits: [{ userId, amount }]                        │  │
│  │  └─ timestamps                                           │  │
│  │                                                           │  │
│  │  Balance Schema: ⭐ KEY SCHEMA                           │  │
│  │  ├─ _id (ObjectId)                                      │  │
│  │  ├─ fromUser (ref: User) ← Who owes                     │  │
│  │  ├─ toUser (ref: User)   ← Who is owed                  │  │
│  │  ├─ amount (Number)      ← How much                     │  │
│  │  ├─ timestamps                                           │  │
│  │  └─ Unique Index: { fromUser, toUser }                  │  │
│  │                                                           │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘

                              │
                              │ Mongoose Queries
                              │
                              ▼

┌─────────────────────────────────────────────────────────────────┐
│                        MONGODB                                   │
│                      Database                                   │
│                    Port 27017                                   │
│                                                                   │
│  Collections:                                                   │
│  ├─ users        {_id, name, email, ...}                       │
│  ├─ groups       {_id, name, createdBy, members[], ...}        │
│  ├─ expenses     {_id, groupId, paidBy, amount, splits[], ...} │
│  └─ balances     {_id, fromUser, toUser, amount, ...}          │
│                  (Unique index on fromUser+toUser)             │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow: Creating an Expense

```
┌────────────────────────────────────────────────────────────┐
│ USER CREATES EXPENSE IN REACT COMPONENT                    │
│                                                             │
│  AddExpenseForm Component:                                 │
│  1. User selects who paid                                  │
│  2. Enters amount                                          │
│  3. Chooses split type                                     │
│  4. Configures splits (equal/exact/percentage)             │
│  5. Clicks "Add Expense"                                   │
│                                                             │
│  Form validation:                                          │
│  ├─ Check all fields filled                                │
│  ├─ Validate splits based on type                          │
│  └─ Show errors if invalid                                 │
└────────────────────────────────────────────────────────────┘
                           ▼

┌────────────────────────────────────────────────────────────┐
│ AXIOS MAKES HTTP POST REQUEST                              │
│                                                             │
│ POST /api/expenses/:groupId/expenses                       │
│                                                             │
│ Request Body:                                              │
│ {                                                          │
│   "paidBy": "userId123",                                   │
│   "amount": 120,                                           │
│   "description": "Dinner",                                 │
│   "splitType": "EQUAL",                                    │
│   "splitData": {                                           │
│     "memberIds": ["user1", "user2"]                        │
│   }                                                        │
│ }                                                          │
└────────────────────────────────────────────────────────────┘
                           ▼

┌────────────────────────────────────────────────────────────┐
│ EXPRESS ROUTER RECEIVES REQUEST                            │
│                                                             │
│ Route: POST /api/expenses/:groupId/expenses                │
│ Handler: ExpenseController.createExpense()                 │
└────────────────────────────────────────────────────────────┘
                           ▼

┌────────────────────────────────────────────────────────────┐
│ CONTROLLER VALIDATES & CALLS SERVICE                       │
│                                                             │
│ ExpenseController.createExpense():                         │
│ 1. Extract req.body                                        │
│ 2. Validate required fields                                │
│ 3. Call ExpenseService.createExpense()                     │
│ 4. Return response or error                                │
└────────────────────────────────────────────────────────────┘
                           ▼

┌────────────────────────────────────────────────────────────┐
│ EXPENSE SERVICE PROCESSES SPLITS                           │
│                                                             │
│ ExpenseService.createExpense():                            │
│                                                             │
│ If splitType === "EQUAL":                                  │
│ ├─ Get list of members                                     │
│ ├─ Calculate: amount / members.length                      │
│ └─ Create splits array with calculated amounts             │
│                                                             │
│ If splitType === "EXACT":                                  │
│ ├─ Validate: sum of splits === total amount                │
│ └─ Use splits as provided                                  │
│                                                             │
│ If splitType === "PERCENTAGE":                             │
│ ├─ Validate: sum of percentages === 100%                   │
│ ├─ Calculate: percentage/100 * amount                      │
│ └─ Create splits array with calculated amounts             │
└────────────────────────────────────────────────────────────┘
                           ▼

┌────────────────────────────────────────────────────────────┐
│ SAVE EXPENSE TO MONGODB                                    │
│                                                             │
│ Expense Document Created:                                  │
│ {                                                          │
│   "_id": ObjectId("..."),                                  │
│   "groupId": ObjectId("..."),                              │
│   "paidBy": ObjectId("..."),                               │
│   "amount": 120,                                           │
│   "description": "Dinner",                                 │
│   "splitType": "EQUAL",                                    │
│   "splits": [                                              │
│     { "userId": ObjectId("user1"), "amount": 60 },         │
│     { "userId": ObjectId("user2"), "amount": 60 }          │
│   ],                                                       │
│   "createdAt": ISODate("..."),                             │
│   "updatedAt": ISODate("...")                              │
│ }                                                          │
└────────────────────────────────────────────────────────────┘
                           ▼

┌────────────────────────────────────────────────────────────┐
│ UPDATE BALANCES (CORE ALGORITHM) ⭐                        │
│                                                             │
│ ExpenseService calls:                                      │
│ BalanceService.updateBalancesForExpense(expense)           │
│                                                             │
│ For each split in splits:                                  │
│ {                                                          │
│   splitPerson = split.userId                               │
│   splitAmount = split.amount                               │
│                                                             │
│   Call: updateBalance(                                     │
│     fromUser: splitPerson,                                 │
│     toUser: paidBy,                                        │
│     amount: splitAmount                                    │
│   )                                                        │
│ }                                                          │
│                                                             │
│ Result: Users now have updated balances                    │
└────────────────────────────────────────────────────────────┘
                           ▼

┌────────────────────────────────────────────────────────────┐
│ BALANCE NETTING LOGIC                                      │
│                                                             │
│ BalanceService.updateBalance(fromUser, toUser, amount):    │
│                                                             │
│ Step 1: Check if forward balance exists (fromUser→toUser)  │
│   IF exists:                                               │
│     └─ Add amount to existing balance                      │
│     └─ Save & return                                       │
│                                                             │
│ Step 2: Check if reverse balance exists (toUser→fromUser)  │
│   IF exists:                                               │
│     ├─ Subtract amount from reverse balance                │
│     ├─ IF result < 0:                                      │
│     │  ├─ Delete reverse balance                           │
│     │  └─ Create new forward balance with |result|         │
│     ├─ ELSE IF result == 0:                                │
│     │  └─ Delete reverse balance (fully settled)           │
│     └─ ELSE:                                               │
│        └─ Update reverse balance with new amount           │
│                                                             │
│ Step 3: No balance exists anywhere                         │
│   └─ Create new forward balance (fromUser→toUser)          │
└────────────────────────────────────────────────────────────┘
                           ▼

┌────────────────────────────────────────────────────────────┐
│ BALANCES UPDATED IN MONGODB                                │
│                                                             │
│ Example:                                                   │
│ Before:                                                    │
│   Balance { fromUser: user2, toUser: paidBy, amount: 50 }  │
│                                                             │
│ Creating expense, user2 owes 60:                           │
│   Reverse exists (toUser owes user2 50)                    │
│   New debt: 60 - 50 = 10                                   │
│   Direction flips!                                         │
│                                                             │
│ After:                                                     │
│   Balance { fromUser: paidBy, toUser: user2, amount: 10 }  │
│                                                             │
│ Result: Payment owed reversed with net amount              │
└────────────────────────────────────────────────────────────┘
                           ▼

┌────────────────────────────────────────────────────────────┐
│ RETURN RESPONSE TO FRONTEND                                │
│                                                             │
│ 201 Created Status Code                                    │
│                                                             │
│ Response:                                                  │
│ {                                                          │
│   "success": true,                                         │
│   "data": {                                                │
│     "_id": ObjectId("..."),                                │
│     "groupId": ObjectId("..."),                            │
│     "paidBy": { "_id": "...", "name": "Alice" },           │
│     "amount": 120,                                         │
│     "description": "Dinner",                               │
│     "splitType": "EQUAL",                                  │
│     "splits": [                                            │
│       { "userId": { "_id": "...", "name": "Bob" },         │
│         "amount": 60 },                                    │
│       { "userId": { "_id": "...", "name": "Charlie" },     │
│         "amount": 60 }                                     │
│     ]                                                      │
│   }                                                        │
│ }                                                          │
└────────────────────────────────────────────────────────────┘
                           ▼

┌────────────────────────────────────────────────────────────┐
│ REACT UPDATES UI                                           │
│                                                             │
│ Component receives response:                               │
│ 1. Add expense to local state                              │
│ 2. Clear form inputs                                       │
│ 3. Close modal                                             │
│ 4. Reload expenses list                                    │
│ 5. Reload balances                                         │
│ 6. Show success message                                    │
│                                                             │
│ User sees:                                                 │
│ ├─ New expense in list                                     │
│ ├─ Updated member counts                                   │
│ └─ Updated balance indicators                              │
└────────────────────────────────────────────────────────────┘
```

## Balance Algorithm Flow Diagram

```
START: Creating expense, Person A pays $100 for 2 people
                           ▼
        ┌──────────────────────────────────────────┐
        │  Person B owes Person A $50               │
        │  (Split amount = $100 / 2)                │
        └──────────────────────────────────────────┘
                           ▼
    ┌───────────────────────────────────────────────────┐
    │ Does balance B→A already exist?                   │
    └───────────────────────────────────────────────────┘
           │                            │
         YES                           NO
           │                            │
           ▼                            ▼
    ┌────────────────┐      ┌────────────────────────────┐
    │ Check if       │      │ Does reverse balance       │
    │ A→B exists?    │      │ A→B exist? (A owes B)      │
    └────────────────┘      └────────────────────────────┘
        │         │               │           │
      YES        NO            YES           NO
       │          │             │             │
       ▼          ▼             ▼             ▼
    ┌─────┐  ┌─────────┐  ┌──────────┐  ┌─────────┐
    │Add  │  │Delete   │  │Subtract  │  │Create   │
    │to   │  │this     │  │from      │  │new B→A  │
    │A→B  │  │branch   │  │reverse   │  │balance  │
    └─────┘  └─────────┘  │          │  │         │
              (B→A doesn't │          │  └─────────┘
              exist, need  ▼          │
              another     ┌──────────┐▼
              check)      │ If ≤0?   │ 
                          └──────────┘
                          │        │
                        YES        NO
                          │        │
                          ▼        ▼
                     ┌──────────┐ ┌──────────┐
                     │ Flip:    │ │ Keep     │
                     │ Delete   │ │ reduced  │
                     │ B→A      │ │ balance  │
                     │ Create   │ │          │
                     │ A→B with │ └──────────┘
                     │ remainder│
                     └──────────┘

EXAMPLE: B owes A $100, then B pays A $60 equal split

            Initial: B→A: 100

            New debt: A owes B 60
                            │
                            ▼
                Does B→A exist? YES
                            │
                        Subtract 60 from 100
                            │
                            ▼
                        Result: 40
                            │
                            ▼
                    Result > 0? YES
                            │
                        Keep B→A: 40
                            │
                            ▼
                    Final: B→A: 40 ✓ (Net settlement)
```

## Database Relationships Diagram

```
                    ┌─────────────┐
                    │    USER     │
                    ├─────────────┤
                    │ _id         │◄────────────┐
                    │ name        │             │
                    │ email       │             │
                    └─────────────┘             │
                         ▲  ▲                   │
                         │  │                   │
              createdBy   │  │   members[]      │
                         │  │                   │
                    ┌────┴──┴─────────┐     ┌──┘
                    │     GROUP       │     │
                    ├─────────────────┤     │
                    │ _id             │     │
                    │ name            │     │
                    │ createdBy ──────┼─────┤
                    │ members[] ──────┼─────┴─→ USER[]
                    └────────┬────────┘
                             │
                             │ groupId
                             │
                    ┌────────▼────────┐
                    │    EXPENSE      │
                    ├─────────────────┤
                    │ _id             │
                    │ groupId ────────┼──────→ GROUP
                    │ paidBy ─────────┼──────→ USER
                    │ amount          │
                    │ description     │
                    │ splitType       │
                    │ splits[] ───────┼──────→ [{ userId, amount }]
                    │                 │        (references USER)
                    │ createdAt       │
                    │ updatedAt       │
                    └─────────────────┘

                  BALANCE (Special)
                    ├─────────────────┐
                    │ _id             │
                    │ fromUser ───────┼──────→ USER (owes)
                    │ toUser ─────────┼──────→ USER (is owed)
                    │ amount          │
                    │                 │
                    │ Unique Index:   │
                    │ (fromUser,      │
                    │  toUser)        │
                    └─────────────────┘

KEY: fromUser → toUser : amount
     (Person A) → (Person B) : $50
     Meaning: A owes B fifty dollars
```

## API Request/Response Flow

```
CLIENT REQUEST:
┌────────────────────────────────────────────────────────┐
│ POST /api/expenses/group123/expenses HTTP/1.1          │
│ Host: localhost:5000                                   │
│ Content-Type: application/json                         │
│                                                        │
│ {                                                      │
│   "paidBy": "user1id",                                 │
│   "amount": 100,                                       │
│   "description": "Lunch",                              │
│   "splitType": "EQUAL",                                │
│   "splitData": {                                       │
│     "memberIds": ["user1id", "user2id"]                │
│   }                                                    │
│ }                                                      │
└────────────────────────────────────────────────────────┘
                           ▼
                  EXPRESS PROCESSES
                           ▼
SERVER RESPONSE:
┌────────────────────────────────────────────────────────┐
│ HTTP/1.1 201 Created                                   │
│ Content-Type: application/json                         │
│                                                        │
│ {                                                      │
│   "success": true,                                     │
│   "data": {                                            │
│     "_id": "exp123",                                   │
│     "groupId": "group123",                             │
│     "paidBy": {                                        │
│       "_id": "user1id",                                │
│       "name": "Alice",                                 │
│       "email": "alice@example.com"                     │
│     },                                                 │
│     "amount": 100,                                     │
│     "description": "Lunch",                            │
│     "splitType": "EQUAL",                              │
│     "splits": [                                        │
│       {                                                │
│         "userId": {                                    │
│           "_id": "user1id",                            │
│           "name": "Alice"                              │
│         },                                             │
│         "amount": 50                                   │
│       },                                               │
│       {                                                │
│         "userId": {                                    │
│           "_id": "user2id",                            │
│           "name": "Bob"                                │
│         },                                             │
│         "amount": 50                                   │
│       }                                                │
│     ]                                                  │
│   }                                                    │
│ }                                                      │
└────────────────────────────────────────────────────────┘
```

---

**These diagrams show:**
1. How data flows from UI to database and back
2. How the balance algorithm works step-by-step
3. Database relationships and schemas
4. Request/response structure

Study these alongside the code for complete understanding.
