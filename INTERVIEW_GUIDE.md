# Interview Guide: Splitwise Application

This document provides talking points and explanations for discussing the Splitwise application in interviews.

## Architecture Overview

### System Design

```
┌─────────────────┐
│   React App     │
│  (Port 3000)    │
└────────┬────────┘
         │ (HTTP/REST)
         │
┌────────▼────────┐
│  Express API    │
│  (Port 5000)    │
└────────┬────────┘
         │
┌────────▼────────┐
│   MongoDB       │
│  (Collections)  │
└─────────────────┘
```

### Key Design Patterns

1. **MVC on Backend**
   - Models: MongoDB schemas
   - Controllers: HTTP request handlers
   - Services: Business logic

2. **Component-Based Frontend**
   - Reusable components
   - Page containers
   - API service layer

3. **RESTful API**
   - Standard HTTP methods
   - JSON request/response
   - Consistent error handling

## Core Algorithm: Balance Simplification

### The Problem
If we naively track every payment, we get complex graphs:
- A pays B $100
- B pays C $100
- C pays A $100
- Result: 3 transactions, even though everyone is even!

### The Solution: Directional Balances

**Key Insight:** Instead of tracking who paid what, track who owes whom.

### Algorithm Explanation

**When expense is created:**

```
1. For each split in expense:
   - splitPerson owes paidPerson the split amount

2. Check if balance already exists:
   - Forward balance (A → B): Add to it
   - Reverse balance (B → A): Subtract from it
   - No balance: Create new one

3. Handle negative balances:
   - If reduction makes reverse balance negative:
     - Delete reverse
     - Create new forward with opposite direction
     - Amount becomes absolute value
```

### Example Walkthrough

**Scenario: 3-person trip**
- Alice: 0
- Bob: 0
- Charlie: 0

**Day 1: Alice pays $60 hotel, split equally**
```
Alice pays $60 ÷ 3 = $20 each
Result:
- Bob owes Alice $20
- Charlie owes Alice $20
```

**Day 2: Bob pays $60 food, split equally**
```
Bob pays $60 ÷ 3 = $20 each
New debts:
- Alice owes Bob $20
- Charlie owes Bob $20

Net with existing:
- Bob owes Alice $20
- Alice owes Bob $20
→ Cancel out to $0

- Charlie owes both $20
```

**Final balances after netted:**
```
- Charlie owes Alice $20
- Charlie owes Bob $20
```

### Why This Matters

1. **Real-world matching**: People settle in the order they spent, not globally optimized
2. **Directional clarity**: Always clear who owes whom
3. **Database efficiency**: Max one balance per directional pair
4. **Minimal transactions**: Reduces complexity

### Interview Points

**"How does balance simplification differ from other approaches?"**

*Other approaches:*
- Graph-based min-transaction: Complex algorithm, overkill for most cases
- Simple tracking: Easier but leads to circular debts
- Directional with netting: **Our approach - clean, simple, directional**

**"What if someone tries to settle more than they owe?"**
- Validated in controller: throws error
- Frontend prevents invalid amounts in select dropdown

**"Can you explain the net settlement logic?"**
```javascript
// Pseudocode of core algorithm
if (directBalance exists) {
  directBalance.amount += newAmount
  save()
} else if (reverseBalance exists) {
  reverseBalance.amount -= newAmount
  
  if (reverseBalance.amount < 0) {
    delete reverseBalance
    create newBalance with absolute value reversed
  } else if (reverseBalance.amount == 0) {
    delete reverseBalance
  } else {
    save(reverseBalance)
  }
} else {
  create newBalance
}
```

## Technical Decisions

### 1. Why MongoDB?
**Pros:**
- Flexible schema for expense splits
- Nested documents fit group/member structure
- No complex joins needed
- Easy to scale horizontally

**Trade-offs:**
- No ACID transactions (SQL would be better)
- Requires careful indexing
- No referential integrity

**Better alternatives:**
- PostgreSQL: For strict ACID requirements
- Firebase: For real-time updates

### 2. Why Express (not Django/Spring)?
**Pros:**
- Node.js ecosystem: Same language as potential frontend
- Lightweight: No heavy framework overhead
- Great async/await support
- npm packages for everything

**Trade-offs:**
- Less opinionated than Django
- Type safety issues (use TypeScript for production)
- Callback hell without async/await

### 3. Why React Hooks (not Redux)?
**Pros:**
- App complexity doesn't warrant Redux
- Hooks are simpler, modern React
- Less boilerplate
- Easier to learn/maintain

**Trade-offs:**
- Props drilling for deep nesting (not an issue here)
- Redux would help with complex global state
- Could refactor to Context API if needed

### 4. Why Tailwind CSS?
**Pros:**
- Utility-first: Fast development
- No naming conflicts
- Small bundle size
- Great for responsive design

**Trade-offs:**
- HTML can look cluttered with many classes
- Harder to customize than CSS-in-JS
- Learning curve for new developers

## API Design

### RESTful Principles

**GET** - Fetch data
```
GET /api/users/:id
GET /api/groups/:id/expenses
```

**POST** - Create data
```
POST /api/users
POST /api/groups/:id/expenses
```

**PUT/PATCH** - Update data (not implemented, but could)
```
PUT /api/expenses/:id
```

**DELETE** - Delete data (not implemented, but could)
```
DELETE /api/expenses/:id
```

### Error Handling

```javascript
// Consistent response format
{
  "success": true/false,
  "data": {...},      // On success
  "message": "..."    // On error
}
```

**HTTP Status Codes:**
- 200: OK
- 201: Created
- 400: Bad Request
- 404: Not Found
- 500: Server Error

### Performance Considerations

**Current:**
- No pagination (assumes <1000 records per group)
- Populates all related data (assumes small datasets)
- No caching

**Scaling improvements:**
- Add pagination: `GET /api/expenses?page=1&limit=50`
- Lazy load: Only return IDs, fetch details on demand
- Redis cache for frequently accessed user data
- Implement GraphQL for flexible data fetching

## Frontend Architecture

### State Management Flow

```
User Action
    ↓
Event Handler (onClick, onSubmit)
    ↓
Call API Service (async)
    ↓
setState (update UI)
    ↓
useEffect (fetch dependencies)
    ↓
Re-render with new data
```

### Component Hierarchy

```
App
├── Navbar
├── Dashboard
│   └── GroupCard (multiple)
├── GroupPage
│   ├── Members section
│   ├── ExpenseList
│   └── AddExpenseForm (modal)
└── BalancesPage
    ├── BalanceCard (you owe)
    ├── BalanceCard (you are owed)
    └── SettleForm (modal)
```

### Data Flow

```
Page component (state)
  ↓
Pass props to child components
  ↓
Child components dispatch events
  ↓
Parent handles event, updates state
  ↓
Re-render with new props
```

## Interview Questions You Might Get

### "How would you scale this to millions of users?"

**Answer:**
1. **Database**: Shard by userId or groupId
2. **Caching**: Redis for user balances, group members
3. **API**: Load balancing (nginx), auto-scaling (Docker)
4. **Search**: Elasticsearch for expense search
5. **Real-time**: WebSockets for balance updates
6. **Async**: Message queues (RabbitMQ) for balance calculations
7. **Storage**: S3 for receipt images if added

### "How would you handle offline functionality?"

**Answer:**
1. Service Workers for offline-first PWA
2. Local storage queue for pending expenses
3. Sync when online
4. Conflict resolution for concurrent edits

### "What about security vulnerabilities?"

**Answer:**
1. **Authentication**: JWT instead of userId in body
2. **Authorization**: Check user owns group/expense
3. **Input validation**: Joi/Yup schemas
4. **SQL injection**: Not applicable (MongoDB)
5. **XSS**: React escapes by default
6. **CORS**: Whitelist allowed origins
7. **Rate limiting**: DDoS protection
8. **HTTPS**: Encrypt in transit
9. **Secrets**: Environment variables, never hardcode

### "How would you implement undo/redo?"

**Answer:**
1. Command pattern: Each action is reversible
2. History stack: Keep list of actions
3. Undo: Pop stack, reverse operation
4. Redo: Keep deleted actions
5. Limitation: Complex with transactions

### "Explain your balance algorithm"

**Answer:** [See Balance Simplification section above]

### "How would you test this?"

**Answer:**

**Backend:**
```javascript
// Jest unit tests for BalanceService
describe('BalanceService', () => {
  test('should create new balance when none exists', async () => {
    await updateBalance(userA, userB, 100);
    const balance = await Balance.findOne({ fromUser: userA, toUser: userB });
    expect(balance.amount).toBe(100);
  });

  test('should net balances correctly', async () => {
    // Create reverse balance: B → A: 60
    // Add: A → B: 100
    // Result should be: A → B: 40
  });
});
```

**Frontend:**
```javascript
// React Testing Library
describe('AddExpenseForm', () => {
  test('should calculate equal split correctly', () => {
    render(<AddExpenseForm members={[alice, bob, charlie]} />);
    fireEvent.change(amountInput, { target: { value: '300' } });
    // Verify splits show 100 each
  });
});
```

**Integration:**
- E2E tests with Cypress/Selenium
- Create expense, verify balance updates
- Settle debt, verify balance clears

### "How would you add notifications?"

**Answer:**
1. **Email**: SendGrid for expense notifications
2. **SMS**: Twilio for payment reminders
3. **In-app**: Socket.io for real-time notifications
4. **Push**: Firebase Cloud Messaging
5. **Preferences**: User settings for notification types

### "What's a mistake you made and how did you fix it?"

**Good answer framework:**
1. Describe the issue clearly
2. Explain the impact
3. Walk through debugging process
4. Show solution
5. What you learned

**Example:**
"Initially, my balance algorithm didn't handle the reverse balance case correctly. When B owed A $100 and A later owed B $60, I was creating duplicate records instead of netting. I added unit tests to catch this, implemented the reverseBalance check, and verified with multiple scenarios."

## Production Deployment Checklist

### Before Launch
- [ ] Add authentication (JWT/OAuth)
- [ ] Implement input validation
- [ ] Add comprehensive logging
- [ ] Setup error tracking (Sentry)
- [ ] Database backups automated
- [ ] HTTPS/SSL enabled
- [ ] Secrets in environment variables
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] Database indexes optimized
- [ ] Load testing completed
- [ ] Security audit done
- [ ] API documentation (Swagger)
- [ ] Monitoring/alerting setup
- [ ] Incident response plan

### Deployment Options
- **Heroku**: Easiest, but pricey
- **AWS**: EC2 + RDS + CloudFront
- **DigitalOcean**: Good balance of price/features
- **Railway/Render**: New, simple alternatives
- **Docker**: Container-based deployment anywhere

## Questions to Ask Interviewer

1. "What scale would this system need to handle?"
2. "What are the latency requirements?"
3. "Do you need real-time updates?"
4. "How much data retention is needed?"
5. "What's the budget for infrastructure?"
6. "Are there compliance requirements (GDPR, etc.)?"

## Key Talking Points Summary

1. **Full-stack understanding**: Can build complete feature from DB to UI
2. **Practical algorithm**: Balance simplification solves real problem
3. **Clean architecture**: Services, controllers, components separation
4. **Error handling**: Try-catch, validation, user feedback
5. **Responsive design**: Tailwind CSS, mobile-friendly
6. **API design**: RESTful, consistent, well-documented
7. **State management**: Hooks for simple cases, knows when Redux needed
8. **Scalability thinking**: Can discuss improvements for growth

## Resources to Review

- RESTful API best practices
- Database normalization
- JavaScript async/await
- React hooks documentation
- MongoDB aggregation pipelines
- Algorithm complexity (O notation)
- System design principles

## Final Note

**Be honest about limitations:**
- "This implementation would need X for production"
- "I chose Y instead of Z because..."
- "If this grew to Z scale, I would..."

**Interviewer appreciates:**
- Trade-off thinking
- Practical solutions over perfection
- Knowing when to add complexity
- Clear communication of decisions
