# Splitwise Backend

Express.js backend for the Splitwise expense sharing application.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **ODM**: Mongoose
- **API**: REST with JSON

## Project Structure

```
src/
├── models/           # MongoDB Schemas
│   ├── User.js
│   ├── Group.js
│   ├── Expense.js
│   └── Balance.js
├── controllers/      # Route Handlers (HTTP Logic)
│   ├── UserController.js
│   ├── GroupController.js
│   ├── ExpenseController.js
│   └── BalanceController.js
├── services/         # Business Logic
│   ├── UserService.js
│   ├── GroupService.js
│   ├── ExpenseService.js
│   └── BalanceService.js
├── routes/           # API Routes
│   ├── userRoutes.js
│   ├── groupRoutes.js
│   ├── expenseRoutes.js
│   └── balanceRoutes.js
├── middleware/       # Express Middleware
│   └── errorHandler.js
└── index.js          # App Entry Point
```

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Create `.env` file:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/splitwise
NODE_ENV=development
```

### 3. Start MongoDB
```bash
mongod
```

### 4. Start Backend Server

Development (with auto-reload):
```bash
npm run dev
```

Production:
```bash
npm start
```

Server runs on `http://localhost:5000`

## Database Models

### User
```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (required, unique),
  timestamps: { createdAt, updatedAt }
}
```

### Group
```javascript
{
  _id: ObjectId,
  name: String (required),
  createdBy: ObjectId (ref: User),
  members: [ObjectId] (ref: User),
  timestamps: { createdAt, updatedAt }
}
```

### Expense
```javascript
{
  _id: ObjectId,
  groupId: ObjectId (ref: Group),
  paidBy: ObjectId (ref: User),
  amount: Number (required, min: 0),
  description: String (required),
  splitType: Enum ['EQUAL', 'EXACT', 'PERCENTAGE'],
  splits: [
    {
      userId: ObjectId (ref: User),
      amount: Number
    }
  ],
  createdAt: Date,
  timestamps: { createdAt, updatedAt }
}
```

### Balance
```javascript
{
  _id: ObjectId,
  fromUser: ObjectId (ref: User, required),
  toUser: ObjectId (ref: User, required),
  amount: Number (required, min: 0),
  timestamps: { createdAt, updatedAt }
  // Unique compound index: { fromUser, toUser }
}
```

## API Routes

### Users
- `POST /api/users` - Create user
- `GET /api/users/:userId` - Get user
- `GET /api/users` - Get all users

### Groups
- `POST /api/groups` - Create group
- `GET /api/groups/:groupId` - Get group
- `POST /api/groups/:groupId/members` - Add member
- `GET /api/users/:userId/groups` - Get user's groups

### Expenses
- `POST /api/expenses/:groupId/expenses` - Create expense
- `GET /api/expenses/:groupId/expenses` - Get group expenses
- `GET /api/expenses/expense/:expenseId` - Get expense by ID

### Balances
- `GET /api/balances/user/:userId` - Get user balances
- `POST /api/balances/settle` - Settle a debt
- `GET /api/balances/simplified/:groupId` - Get simplified balances

## Service Layer

### UserService
```javascript
createUser(name, email)        // Create new user
getUserById(userId)            // Get user by ID
getAllUsers()                  // Get all users
```

### GroupService
```javascript
createGroup(name, createdBy)   // Create group
getGroupById(groupId)          // Get group with populated data
addMemberToGroup(groupId, userId) // Add member
getGroupsForUser(userId)       // Get user's groups
```

### ExpenseService
```javascript
createExpense(groupId, paidBy, amount, description, splitType, splitData)
getExpensesByGroupId(groupId)
getExpenseById(expenseId)
```

**Split Type Handling:**
- `EQUAL`: Divides amount equally among members
- `EXACT`: Validates splits sum to total
- `PERCENTAGE`: Validates percentages sum to 100

### BalanceService
```javascript
updateBalancesForExpense(expense)    // Called after creating expense
updateBalance(fromUserId, toUserId, amount) // Core algorithm
getBalancesForUser(userId)           // Get user's balances
settleBalance(fromUserId, toUserId, amount) // Settle debt
getSimplifiedBalances(groupId)       // Get optimized balances
```

## Balance Algorithm

### Key Logic
When updating balance between two users:

```javascript
// Check if direct balance exists (A -> B)
const directBalance = findOne({ fromUser: A, toUser: B })

// Check if reverse balance exists (B -> A)
const reverseBalance = findOne({ fromUser: B, toUser: A })

If directBalance exists:
  Add amount to balance
  Save

Else if reverseBalance exists:
  Subtract amount from reverse balance
  If result < 0: Delete reverse, create new (A -> B) with |amount|
  If result = 0: Delete reverse
  If result > 0: Keep reverse with new amount

Else:
  Create new balance (A -> B)
```

### Example
```
A pays $100 for lunch, B owes half ($50)
- Create: B owes A $50

Later, A buys B's $60 cinema ticket
- A now owes B $60
- Existing: B owes A $50
- Net: A owes B $10 (60 - 50)
```

## Error Handling

All endpoints return consistent JSON structure:

**Success:**
```json
{
  "success": true,
  "data": { /* response data */ }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description"
}
```

## Testing API

Use Postman, Thunder Client, or cURL:

```bash
# Create User
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com"}'

# Create Group
curl -X POST http://localhost:5000/api/groups \
  -H "Content-Type: application/json" \
  -d '{"name":"Trip","createdBy":"<userId>"}'

# Create Expense
curl -X POST http://localhost:5000/api/expenses/<groupId>/expenses \
  -H "Content-Type: application/json" \
  -d '{
    "paidBy":"<userId>",
    "amount":100,
    "description":"Dinner",
    "splitType":"EQUAL",
    "splitData":{"memberIds":["<userId1>","<userId2>"]}
  }'
```

## Performance Optimization

1. **Indexing**
   - `Group.members`: Array lookup
   - `Balance.fromUser + toUser`: Compound index
   - `Expense.groupId`: Frequent queries

2. **Population**
   - Only populate when needed
   - Use `.lean()` for read-only queries
   - Implement pagination for large result sets

3. **Caching**
   - Cache user groups list
   - Cache balance summaries
   - Redis for high-traffic scenarios

## Debugging

### Enable Logging
```javascript
// In index.js
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}
```

### MongoDB Debugging
```javascript
mongoose.set('debug', true);
```

### Common Issues
- **Duplicate key error**: Check unique constraints
- **Validation error**: Verify required fields
- **Population fails**: Ensure ref matches model name
- **Balance miscalculation**: Debug updateBalance logic

## Production Checklist

- [ ] Add authentication (JWT)
- [ ] Implement request validation (Joi/Yup)
- [ ] Add logging (Winston)
- [ ] Setup error tracking (Sentry)
- [ ] Implement rate limiting
- [ ] Add input sanitization
- [ ] Setup CI/CD pipeline
- [ ] Configure HTTPS
- [ ] Database backups
- [ ] Load testing
- [ ] API documentation (Swagger)

## Deployment

### Heroku
```bash
heroku create splitwise-api
heroku config:set MONGODB_URI="your_mongodb_uri"
git push heroku main
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## Support

For issues or questions, refer to the main README.md
