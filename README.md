# Splitwise - Expense Sharing Application

A full-stack application to manage shared expenses among groups, similar to Splitwise. Supports equal, exact amount, and percentage-based splits with automatic balance simplification.

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **ODM**: Mongoose
- **API**: REST with JSON

### Frontend
- **Framework**: React 18
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS
- **State Management**: React Hooks

## Project Structure

```
Split-wiseproject/
├── backend/
│   ├── src/
│   │   ├── models/          # MongoDB schemas
│   │   ├── controllers/     # Route handlers
│   │   ├── services/        # Business logic
│   │   ├── routes/          # API endpoints
│   │   ├── middleware/      # Express middleware
│   │   └── index.js         # App entry point
│   ├── package.json
│   ├── .env                 # Environment variables
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API client (Axios)
│   │   ├── App.jsx         # Main app component
│   │   ├── index.js        # Entry point
│   │   └── index.css       # Global styles
│   ├── public/
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── README.md
└── README.md (this file)
```

## Setup Instructions

### Prerequisites
- Node.js 14+ and npm
- MongoDB running locally or connection string ready
- Git

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file with:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/splitwise
   NODE_ENV=development
   ```

4. Start MongoDB (if running locally):
   ```bash
   mongod
   ```

5. Start the backend server:
   ```bash
   npm start
   ```

   For development with auto-reload:
   ```bash
   npm run dev
   ```

   Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

   Frontend will open at `http://localhost:3000`

## API Endpoints

### User APIs

#### Create User
```
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com"
}

Response:
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Get User by ID
```
GET /api/users/{userId}

Response:
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Group APIs

#### Create Group
```
POST /api/groups
Content-Type: application/json

{
  "name": "Vegas Trip",
  "createdBy": "507f1f77bcf86cd799439011"
}

Response:
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Vegas Trip",
    "createdBy": {...},
    "members": [...]
  }
}
```

#### Get Group
```
GET /api/groups/{groupId}

Response:
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Vegas Trip",
    "createdBy": {...},
    "members": [...]
  }
}
```

#### Add Member to Group
```
POST /api/groups/{groupId}/members
Content-Type: application/json

{
  "userId": "507f1f77bcf86cd799439013"
}

Response:
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Vegas Trip",
    "members": [...]
  }
}
```

### Expense APIs

#### Create Expense - Equal Split
```
POST /api/expenses/{groupId}/expenses
Content-Type: application/json

{
  "paidBy": "507f1f77bcf86cd799439011",
  "amount": 120,
  "description": "Dinner",
  "splitType": "EQUAL",
  "splitData": {
    "memberIds": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"]
  }
}

Response:
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "groupId": "507f1f77bcf86cd799439012",
    "paidBy": {...},
    "amount": 120,
    "description": "Dinner",
    "splitType": "EQUAL",
    "splits": [
      {"userId": {...}, "amount": 60},
      {"userId": {...}, "amount": 60}
    ]
  }
}
```

#### Create Expense - Exact Amount Split
```
POST /api/expenses/{groupId}/expenses
Content-Type: application/json

{
  "paidBy": "507f1f77bcf86cd799439011",
  "amount": 100,
  "description": "Groceries",
  "splitType": "EXACT",
  "splitData": {
    "splits": [
      {"userId": "507f1f77bcf86cd799439011", "amount": 60},
      {"userId": "507f1f77bcf86cd799439012", "amount": 40}
    ]
  }
}
```

#### Create Expense - Percentage Split
```
POST /api/expenses/{groupId}/expenses
Content-Type: application/json

{
  "paidBy": "507f1f77bcf86cd799439011",
  "amount": 200,
  "description": "Hotel",
  "splitType": "PERCENTAGE",
  "splitData": {
    "splits": [
      {"userId": "507f1f77bcf86cd799439011", "percentage": 50},
      {"userId": "507f1f77bcf86cd799439012", "percentage": 50}
    ]
  }
}
```

#### Get Group Expenses
```
GET /api/expenses/{groupId}/expenses

Response:
{
  "success": true,
  "data": [...]
}
```

### Balance APIs

#### Get User Balances
```
GET /api/balances/user/{userId}

Response:
{
  "success": true,
  "data": {
    "userOwes": [
      {
        "toUser": {...},
        "amount": 50
      }
    ],
    "othersOwe": [
      {
        "fromUser": {...},
        "amount": 100
      }
    ]
  }
}
```

#### Settle Balance
```
POST /api/balances/settle
Content-Type: application/json

{
  "fromUserId": "507f1f77bcf86cd799439011",
  "toUserId": "507f1f77bcf86cd799439012",
  "amount": 50
}

Response:
{
  "success": true,
  "message": "Settlement of $50 recorded"
}
```

## Balance Simplification Algorithm

### Core Concept

The balance simplification algorithm maintains directional balances to minimize the number of transactions needed to settle all debts. This is different from simply tracking who paid what.

### Algorithm Logic

**When an expense is created:**

1. For each split in the expense:
   - The person who paid the expense is owed money by the split person
   - Record this as: `splitPerson owes paidPerson` the split amount

2. **Net Settlement (Key Optimization):**
   - If A owes B $100 and B owes A $70:
     - Instead of two transactions, calculate net
     - Result: A owes B $30 (one transaction)
   
3. **Balance Update Process:**
   ```
   If directBalance exists (A -> B):
     Add to existing balance
   
   Else if reverseBalance exists (B -> A):
     Reduce reverse balance amount
     If amount becomes negative:
       Delete reverse balance
       Create new balance in opposite direction with absolute value
     If amount becomes zero:
       Delete the balance record
   
   Else:
     Create new balance (A -> B)
   ```

### Example Walkthrough

**Scenario:**
- Group: Trip [Alice, Bob]
- Day 1: Alice pays $60 for hotel, split equally → Bob owes Alice $30
- Day 2: Bob pays $80 for food, split equally → Alice owes Bob $40

**Step 1 (After Day 1):**
```
Balance: Bob owes Alice $30
```

**Step 2 (After Day 2):**
```
New debt: Alice owes Bob $40
Existing: Bob owes Alice $30

Net settlement:
- Reverse balance exists (Bob -> Alice $30)
- New debt is $40 (more than $30)
- Result: Alice owes Bob $10 (40 - 30)
- Delete Bob -> Alice balance
- Create Alice -> Bob balance of $10
```

**Final Balance:**
```
Alice owes Bob $10
```

Instead of multiple transactions, just one $10 payment settles everything.

### Why This Approach?

1. **Minimal Transactions**: Reduces complexity and real-world payment count
2. **Directional Clarity**: Always clear who owes whom
3. **Database Efficiency**: Each balance pair has at most one record
4. **Real-world Accuracy**: Matches actual payment patterns

## Frontend Features

### Dashboard
- View all groups you're part of
- Create new groups
- Quick access to group details

### Group Page
- View all members in group
- Add new members to group
- List all expenses with details
- Add new expenses with dynamic split UI

### Add Expense Modal
- Select who paid
- Enter amount and description
- Choose split type:
  - **Equal**: Divide equally among selected members
  - **Exact**: Specify exact amount for each member
  - **Percentage**: Split by percentage (validates 100% total)
- Dynamic UI updates based on split type

### Balances Page
- View total net balance
- See "You Owe" balances (red)
- See "You Are Owed" balances (green)
- Settle individual debts

## Code Highlights

### Service Layer Pattern (Backend)
```javascript
// services/ExpenseService.js - Business logic
class ExpenseService {
  async createExpense(groupId, paidBy, amount, description, splitType, splitData) {
    // Input validation
    // Split logic based on type
    // Save to database
    // Update balances
  }
}

// controllers/ExpenseController.js - HTTP handling
class ExpenseController {
  async createExpense(req, res) {
    const { groupId, paidBy, amount, ... } = req.body;
    const expense = await ExpenseService.createExpense(...);
    res.json({ success: true, data: expense });
  }
}
```

### API Client Pattern (Frontend)
```javascript
// services/api.js - Centralized API calls
export const createExpense = async (groupId, paidBy, amount, ...) => {
  const response = await api.post(`/expenses/${groupId}/expenses`, {...});
  return response.data.data;
};

// pages/GroupPage.jsx - Usage
const newExpense = await createExpense(groupId, paidBy, amount, ...);
```

### Component Composition (Frontend)
```javascript
// Reusable components
<AddExpenseForm 
  members={group.members} 
  onSubmit={handleAddExpense}
/>

<BalanceCard 
  toUser={balance.toUser} 
  amount={balance.amount}
  type="owes"
/>
```

## Error Handling

### Backend
- Try-catch blocks in all controllers
- Validation for required fields
- MongoDB validation schemas
- Descriptive error messages

### Frontend
- Try-catch in async operations
- User-friendly alert messages
- Loading states for async operations
- Error logging to console

## Production Considerations

1. **Authentication**: Add JWT-based auth (currently bypassed with userId)
2. **Input Validation**: Implement stricter validation on both sides
3. **Rate Limiting**: Add rate limiting for API endpoints
4. **Logging**: Implement structured logging (Winston/Morgan)
5. **Testing**: Add Jest unit tests and integration tests
6. **CORS**: Configure CORS for production domain
7. **Environment**: Use different configs for dev/staging/prod
8. **Database**: Enable MongoDB authentication and encryption
9. **API Documentation**: Use Swagger/OpenAPI
10. **Caching**: Implement Redis caching for frequently accessed data

## Interview Explanation

### Key Design Decisions

1. **Directional Balances**
   - Why: Minimizes transactions, maintains clarity
   - Trade-off: Slightly more complex algorithm vs. simpler data model

2. **Mongoose ODM**
   - Why: Type safety, built-in validation, middleware support
   - Trade-off: Less flexible than raw MongoDB for some queries

3. **Service Layer Pattern**
   - Why: Separation of concerns, testable business logic
   - Trade-off: Extra abstraction layer

4. **React Hooks**
   - Why: Modern, functional approach, good for simple apps
   - Trade-off: Could use Context API or Redux for larger apps

### Scalability Improvements

1. **Denormalization**: Cache frequently-accessed user data
2. **Sharding**: Partition by groupId for large datasets
3. **Caching Layer**: Redis for balances and group data
4. **Async Processing**: Queue expense creation for batch processing
5. **Database Indexing**: Add indexes on frequently-queried fields
6. **Microservices**: Separate balance service, notification service

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Check MONGODB_URI in .env
- Verify connection string format

### CORS Error
- Backend is running on port 5000
- Frontend is running on port 3000
- CORS is enabled in Express app

### Port Already in Use
```bash
# Kill process on port 5000 (backend)
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9
```

## Future Features

1. **Notifications**: Email/SMS notifications for new expenses
2. **File Uploads**: Receipt photos for expenses
3. **Advanced Reporting**: Charts and analytics
4. **Export**: CSV export of transactions
5. **Mobile App**: React Native version
6. **Recurring Expenses**: Automatic recurring expense creation
7. **Comments**: Add comments to expenses
8. **History**: Undo/redo functionality

## License

MIT License

## Support

For questions or issues, please create an GitHub issue or contact the development team.
