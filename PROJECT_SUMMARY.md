# Splitwise Application - Complete Project Summary

## 🎯 Project Overview

A full-stack expense sharing application (similar to Splitwise) that allows users to:
- Create groups and add members
- Record shared expenses
- Split costs in multiple ways (equal, exact amount, percentage)
- Track who owes whom
- Simplify and settle debts

## 📦 Deliverables

### ✅ Backend (Express.js + MongoDB)
- **Framework**: Express.js (Node.js)
- **Database**: MongoDB with Mongoose ODM
- **Structure**: MVC pattern with Services
- **API**: RESTful with JSON responses

**Components:**
- 4 Models: User, Group, Expense, Balance
- 4 Controllers: UserController, GroupController, ExpenseController, BalanceController
- 4 Services: UserService, GroupService, ExpenseService, BalanceService
- 4 Route files: userRoutes, groupRoutes, expenseRoutes, balanceRoutes
- Error handling middleware
- Main app entry point (index.js)

### ✅ Frontend (React)
- **Framework**: React 18
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS
- **State**: React Hooks

**Components:**
- Navbar (navigation)
- GroupCard (group display)
- ExpenseList (expense display)
- AddExpenseForm (create expenses with dynamic splits)
- BalanceCard (balance display)
- SettleForm (settle debts)

**Pages:**
- Dashboard (view groups, create groups)
- GroupPage (view group details, add members, manage expenses)
- BalancesPage (view all balances, settle debts)

**Services:**
- api.js (centralized Axios client for all backend calls)

### ✅ Documentation
1. **README.md** - Main project overview with API specs and balance algorithm
2. **backend/README.md** - Backend documentation with setup and architecture
3. **frontend/README.md** - Frontend documentation with component specs
4. **QUICKSTART.md** - 5-minute setup guide with cURL examples
5. **INTERVIEW_GUIDE.md** - Interview talking points and deep dives

## 🏗️ Architecture

### Database Schema

```javascript
// User
{
  _id, name, email, timestamps
}

// Group
{
  _id, name, createdBy (ref User), members: [ref User], timestamps
}

// Expense
{
  _id, groupId (ref Group), paidBy (ref User), amount, description,
  splitType (EQUAL|EXACT|PERCENTAGE),
  splits: [{ userId (ref User), amount }],
  timestamps
}

// Balance
{
  _id, fromUser (ref User), toUser (ref User), amount, timestamps
  // Unique compound index on (fromUser, toUser)
}
```

### API Endpoints

```
USER APIS
POST   /api/users                    - Create user
GET    /api/users/:userId            - Get user
GET    /api/users                    - Get all users

GROUP APIS
POST   /api/groups                   - Create group
GET    /api/groups/:groupId          - Get group
POST   /api/groups/:groupId/members  - Add member to group
GET    /api/users/:userId/groups     - Get user's groups

EXPENSE APIS
POST   /api/expenses/:groupId/expenses     - Create expense
GET    /api/expenses/:groupId/expenses     - Get group expenses
GET    /api/expenses/expense/:expenseId    - Get expense by ID

BALANCE APIS
GET    /api/balances/user/:userId              - Get user balances
POST   /api/balances/settle                    - Settle debt
GET    /api/balances/simplified/:groupId       - Get simplified balances
```

## 🎓 Core Algorithm: Balance Simplification

### Problem Statement
Without simplification, tracking expenses creates complex debt graphs with circular dependencies. We need to reduce this to minimum transactions.

### Solution: Directional Netting

**Key Idea:** Track only directional balances between user pairs, not historical transactions.

### Algorithm in Detail

```javascript
/**
 * When creating an expense:
 * 1. For each split, the split person owes the payer
 * 2. Update balance using netting logic:
 */

updateBalance(fromUser, toUser, amount) {
  // Check forward balance: fromUser → toUser
  const directBalance = find({ fromUser, toUser })
  
  // Check reverse balance: toUser → fromUser
  const reverseBalance = find({ fromUser: toUser, toUser: fromUser })
  
  if (directBalance exists) {
    directBalance.amount += amount  // Add to existing
    save()
  }
  else if (reverseBalance exists) {
    reverseBalance.amount -= amount  // Reduce reverse
    
    if (reverseBalance.amount < 0) {
      // Flip direction
      delete reverseBalance
      create({ fromUser, toUser, amount: |result| })
    }
    else if (reverseBalance.amount == 0) {
      delete reverseBalance  // Fully settled
    }
    else {
      save(reverseBalance)  // Keep reduced reverse
    }
  }
  else {
    create({ fromUser, toUser, amount })  // New balance
  }
}
```

### Example Walkthrough

**Trip Scenario: Alice, Bob, Charlie**

**Day 1:** Alice pays $90 hotel, split equally
```
$90 ÷ 3 = $30 each
→ Bob owes Alice $30
→ Charlie owes Alice $30
```

**Day 2:** Bob pays $60 dinner, Alice and Bob split it
```
A: $30, B: $30
→ Alice owes Bob $30
→ But Bob owes Alice $30 already
→ Net result: $0 (they're even!)
```

**Day 3:** Charlie pays $100 gas, split equally
```
$100 ÷ 3 = $33.33 each
→ Alice owes Charlie $33.33
→ Bob owes Charlie $33.33
→ (Charlie already owes Alice $30)
```

**Final Balances:**
```
Alice → Charlie: $3.33 (owes)
Bob → Charlie: $33.33 (owes)
```

### Why This Approach?

1. **Real-world matching**: Payments match order of spending
2. **Directional clarity**: Always clear who owes whom
3. **Minimal state**: Max one balance per user pair
4. **Efficient**: O(1) update when balance exists
5. **Scalable**: Each transaction is independent

## 💻 Tech Stack Rationale

### Backend: Node.js + Express + MongoDB

**Why Node.js?**
- JavaScript everywhere (frontend too)
- Excellent async/await support
- Large npm ecosystem
- Great for I/O-bound applications

**Why Express?**
- Lightweight, unopinionated framework
- Perfect for REST APIs
- Easy to add middleware
- Well-documented, huge community

**Why MongoDB?**
- Flexible schema for varying split structures
- Nested documents fit group hierarchy
- No complex joins needed
- Scales horizontally via sharding

**When would you reconsider?**
- PostgreSQL: If ACID transactions critical, complex queries needed
- Java Spring: If need type safety, larger team
- GraphQL: If client needs flexible data fetching

### Frontend: React + Tailwind + Hooks

**Why React?**
- Component reusability
- Large ecosystem
- Job market demand
- Declarative UI makes code readable

**Why Tailwind CSS?**
- Utility-first → fast development
- Small bundle size
- Great responsive design
- No naming conflicts

**Why React Hooks?**
- Modern, simpler than class components
- No Redux needed for this app complexity
- Easy to understand and maintain
- Could upgrade to Context API if needed

**When would you reconsider?**
- Redux/Zustand: For complex global state
- TypeScript: For larger team, type safety
- Next.js: For SSR, better SEO
- Vue/Angular: Depending on team expertise

## 🚀 Key Features Implemented

### 1. User Management
- Create users
- Retrieve user details
- Track user participation in groups

### 2. Group Management
- Create groups
- Add members to groups
- View group details with all members

### 3. Expense Tracking
- **Equal Split**: Divide amount equally among selected members
  ```
  Amount: $300, Members: 3 → Each pays $100
  ```
- **Exact Amount Split**: Specify exact amount per member
  ```
  A: $100, B: $80, C: $20 (must sum to total)
  ```
- **Percentage Split**: Split by percentage
  ```
  A: 50%, B: 30%, C: 20% (must sum to 100%)
  ```

### 4. Balance Management
- View all balances (who owes whom)
- Automatic net settlement on each expense
- Distinguish between:
  - "You Owe" (owed debts)
  - "You Are Owed" (receivables)
  - Net balance (overall owed/owing)

### 5. Settlement
- Record debt settlements
- Update balance records
- Clear fully settled debts

## 📊 Frontend User Interface

### Dashboard
- Grid of groups user is part of
- Create new group button
- Quick access to group pages
- Shows member count

### Group Page
- List of members with badges
- Add member functionality
- All group expenses in chronological order
- Add expense with modal
- Dynamic split configuration UI

### Add Expense Modal
- Dropdown to select who paid
- Amount input (number)
- Description textarea
- Split type selector
- Dynamic input fields based on split type:
  - **Equal**: Checkboxes for members
  - **Exact**: Input fields for amounts
  - **Percentage**: Input fields for percentages

### Balances Page
- Net balance at top (color-coded)
- "You Owe" section (red cards)
- "You Are Owed" section (green cards)
- Settle debt button/form
- Amount and creditor clearly displayed

## 🔐 Security Considerations

### Current (Development)
- No authentication
- User ID passed in requests
- No input validation beyond frontend

### Production Improvements Needed
1. **Authentication**: JWT or OAuth2
2. **Authorization**: Verify user can access group/expense
3. **Input Validation**: Server-side validation with Joi/Yup
4. **CORS**: Whitelist specific origins
5. **Rate Limiting**: Prevent brute force attacks
6. **HTTPS**: Encrypt all traffic
7. **Secrets**: Never hardcode API keys
8. **SQL Injection**: Not applicable (using Mongoose ORM)
9. **XSS Protection**: React escapes by default
10. **Logging**: Audit trail for transactions

## 📈 Scalability Roadmap

### Current (MVP)
- Single MongoDB instance
- Single Express server
- No caching

### Phase 1 (10k users)
- Implement pagination
- Add Redis caching for balances
- Database indexing on frequently-used fields
- Load balancing for backend

### Phase 2 (100k users)
- MongoDB sharding by userId
- Elasticsearch for expense search
- Message queue for balance calculations
- CDN for static assets

### Phase 3 (1M+ users)
- Microservices: Split Balance service
- Cassandra for time-series expense data
- Real-time updates with WebSockets
- Distributed caching layer

## 📝 Testing Strategy

### Backend Unit Tests
```javascript
// BalanceService.test.js
describe('Balance Algorithm', () => {
  test('Forward balance: should add to existing', async () => {
    // Create balance A → B: 100
    // Add amount 50
    // Assert balance becomes 150
  });

  test('Reverse balance: should net correctly', async () => {
    // Create reverse balance B → A: 100
    // Add amount 60 (A → B)
    // Assert creates A → B: 40 and deletes reverse
  });

  test('Full settlement: should delete when amount is 0', async () => {
    // Create balance A → B: 50
    // Settle 50
    // Assert balance is deleted
  });
});
```

### Frontend Component Tests
```javascript
// AddExpenseForm.test.jsx
describe('AddExpenseForm', () => {
  test('Equal split: should calculate correctly', () => {
    // Render with 3 members, $300 amount
    // Assert each member sees $100
  });

  test('Percentage split: should validate 100%', () => {
    // Enter 50%, 30%, 20%
    // Submit
    // Assert success (100%)
  });
});
```

### Integration Tests
```bash
# End-to-end with Cypress
1. Create group
2. Add members
3. Add equal split expense
4. Add percentage expense
5. Verify balances calculated correctly
6. Settle debt
7. Verify balance updated
```

## 🎯 Interview Prep Highlights

### Talking Points
1. **Full-stack ownership**: Built both backend and frontend
2. **Algorithm thinking**: Implemented practical balance simplification
3. **MVC architecture**: Clean separation of concerns
4. **Error handling**: Comprehensive validation and feedback
5. **Responsive design**: Works on all devices
6. **Production thinking**: Discussed scalability, security, testing

### Common Questions

**"How would you handle failures?"**
- Try-catch blocks for async operations
- User-friendly error messages
- Logging for debugging
- Retry logic for network failures

**"How would you scale this?"**
- Database sharding by groupId
- Redis caching for hot data
- Message queues for heavy operations
- Microservices for independent scaling

**"What about edge cases?"**
- Zero-value splits ignored
- Invalid percentage sums rejected at validation
- Circular debts handled by netting
- Duplicate members prevented in groups

**"How would you optimize performance?"**
- Database indexes on foreign keys
- Pagination for large result sets
- Lazy loading of data
- Memoization of expensive components

## 📋 Folder Structure Summary

```
Split-wiseproject/
├── backend/
│   ├── src/
│   │   ├── models/          (4 Mongoose schemas)
│   │   ├── controllers/     (4 HTTP handlers)
│   │   ├── services/        (4 business logic layers)
│   │   ├── routes/          (4 API routes)
│   │   ├── middleware/      (error handling)
│   │   └── index.js         (Express app)
│   ├── package.json
│   ├── .env                 (config)
│   ├── README.md
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   ├── components/      (6 reusable components)
│   │   ├── pages/          (3 page components)
│   │   ├── services/       (API client)
│   │   ├── App.jsx         (main app)
│   │   ├── index.js        (entry point)
│   │   └── index.css       (globals)
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── README.md
│   └── .gitignore
├── README.md               (main docs)
├── QUICKSTART.md          (5-min setup)
├── INTERVIEW_GUIDE.md     (interview prep)
└── .gitignore
```

## ✨ Standout Features

1. **Balance Simplification Algorithm**
   - Not a common implementation
   - Shows algorithm thinking
   - Practical, not academic

2. **Dynamic Expense Form**
   - Changes UI based on split type
   - Real-time validation
   - Good UX

3. **Directional Balances**
   - Clean data model
   - Eliminates circular debts
   - Efficient querying

4. **Complete Documentation**
   - Multiple levels of detail
   - Interview-ready explanations
   - Quick start guide
   - API specs

5. **Production Mindset**
   - Error handling throughout
   - Separation of concerns
   - Scalability thinking
   - Security considerations

## 🎓 Learning Outcomes

By studying this project, you'll learn:
- Full-stack development workflow
- REST API design principles
- Database modeling with MongoDB
- React component architecture
- Algorithm design for real problems
- System scaling considerations
- Production-ready code patterns

## 🚀 Next Steps to Deploy

1. **Backend Deployment (Heroku)**
   - Create Heroku account
   - Connect MongoDB Atlas
   - Deploy with `git push heroku main`

2. **Frontend Deployment (Netlify)**
   - Build with `npm run build`
   - Push `build/` folder to Netlify
   - Configure environment variables

3. **Enhancements for Production**
   - Add JWT authentication
   - Implement rate limiting
   - Setup monitoring and logging
   - Add comprehensive tests
   - API documentation (Swagger)

## 📚 Resources

- **Node.js/Express**: expressjs.com
- **MongoDB**: mongodb.com/docs
- **React**: react.dev
- **Tailwind**: tailwindcss.com
- **Axios**: axios-http.com

## 💡 Key Takeaway

This project demonstrates:
- **Ability to build complete features**: From database to UI
- **Problem-solving**: Real algorithm for real problem
- **Code organization**: Clean, maintainable structure
- **Communication**: Well-documented, interview-ready
- **Production thinking**: Scalability, security, testing

Perfect for portfolio, interviews, or as starting point for SaaS product.
