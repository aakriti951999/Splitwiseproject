# 📚 Splitwise Application - Complete Documentation Index

Welcome! This is your complete guide to the Splitwise expense sharing application.

## 📖 Documentation Files

### Getting Started
1. **[README.md](./README.md)** ⭐ START HERE
   - Project overview
   - Complete tech stack
   - API endpoint documentation
   - Balance simplification algorithm explained
   - Production considerations

2. **[QUICKSTART.md](./QUICKSTART.md)** - 5 Minute Setup
   - Step-by-step setup instructions
   - Backend & frontend startup
   - Sample API calls with cURL
   - Testing checklist

3. **[ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md)** - Detailed Setup
   - MongoDB installation (local & cloud)
   - Node.js setup
   - Environment configuration
   - Database schema & seeding
   - Development tools setup
   - Troubleshooting guide

### Project Documentation
4. **[backend/README.md](./backend/README.md)** - Backend Deep Dive
   - Backend architecture and structure
   - MongoDB models schema
   - Service layer documentation
   - API route documentation
   - Balance algorithm pseudocode
   - Performance optimization tips
   - Deployment instructions

5. **[frontend/README.md](./frontend/README.md)** - Frontend Deep Dive
   - Component documentation
   - Page component specs
   - API service layer details
   - Styling with Tailwind CSS
   - State management with Hooks
   - Development workflow
   - Testing checklist

### Interview & Learning
6. **[INTERVIEW_GUIDE.md](./INTERVIEW_GUIDE.md)** - Interview Preparation
   - Architecture overview
   - Balance algorithm detailed explanation
   - Technical decision rationale
   - Common interview questions & answers
   - Scalability discussion
   - Security considerations
   - Production deployment checklist

7. **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - Complete Project Summary
   - Project deliverables checklist
   - Architecture diagrams
   - Core algorithm walkthrough
   - Tech stack rationale
   - Features implemented
   - Scalability roadmap
   - Testing strategy
   - Learning outcomes

## 🎯 Quick Navigation

### I want to...

**Get started quickly**
→ Read [QUICKSTART.md](./QUICKSTART.md) (5 minutes)

**Understand the balance algorithm**
→ Read [README.md](./README.md) "Balance Simplification" section

**Set up development environment**
→ Follow [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md)

**Learn backend architecture**
→ Read [backend/README.md](./backend/README.md)

**Learn frontend architecture**
→ Read [frontend/README.md](./frontend/README.md)

**Prepare for interview**
→ Study [INTERVIEW_GUIDE.md](./INTERVIEW_GUIDE.md)

**Understand complete project**
→ Read [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)

## 📁 Project Structure

```
Split-wiseproject/
├── backend/                    # Node.js + Express + MongoDB
│   ├── src/
│   │   ├── models/            # Mongoose schemas (4 models)
│   │   ├── controllers/       # Route handlers (4 controllers)
│   │   ├── services/          # Business logic (4 services)
│   │   ├── routes/            # API routes (4 route files)
│   │   ├── middleware/        # Error handling
│   │   └── index.js           # Express app entry point
│   ├── package.json           # Dependencies
│   ├── .env                   # Configuration
│   ├── README.md              # Backend documentation
│   └── .gitignore
│
├── frontend/                   # React + Tailwind CSS
│   ├── src/
│   │   ├── components/        # Reusable components (6)
│   │   ├── pages/            # Page components (3)
│   │   ├── services/         # API client
│   │   ├── App.jsx           # Main component
│   │   ├── index.js          # React entry point
│   │   └── index.css         # Global styles
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── README.md             # Frontend documentation
│   └── .gitignore
│
├── README.md                  # Main project documentation
├── QUICKSTART.md             # 5-minute setup guide
├── ENVIRONMENT_SETUP.md      # Detailed environment setup
├── INTERVIEW_GUIDE.md        # Interview preparation
├── PROJECT_SUMMARY.md        # Complete project summary
├── .gitignore
└── This file (INDEX.md)      # Documentation index
```

## 🚀 Quick Start Commands

### Backend Setup
```bash
cd backend
npm install
npm start          # Server on port 5000
```

### Frontend Setup (new terminal)
```bash
cd frontend
npm install
npm start          # App on port 3000
```

### Test API (in another terminal)
```bash
curl http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com"}'
```

## 📊 What's Included

### Backend (Express.js + MongoDB)
- ✅ 4 MongoDB Schemas (User, Group, Expense, Balance)
- ✅ 4 Controllers (HTTP request handling)
- ✅ 4 Services (Business logic & algorithms)
- ✅ 4 Route files (API endpoints)
- ✅ Error handling middleware
- ✅ Balance simplification algorithm
- ✅ Support for 3 split types (Equal, Exact, Percentage)
- ✅ Automatic balance netting

### Frontend (React + Tailwind)
- ✅ 6 Reusable Components
- ✅ 3 Page Components (Dashboard, GroupPage, BalancesPage)
- ✅ Axios API service layer
- ✅ React Router navigation
- ✅ Tailwind CSS styling
- ✅ Responsive design
- ✅ Dynamic expense form with split calculation
- ✅ Real-time balance tracking

### Documentation
- ✅ API endpoint specs with examples
- ✅ Database schema documentation
- ✅ Component documentation
- ✅ Balance algorithm explanation (with walkthroughs)
- ✅ Interview preparation guide
- ✅ Setup & troubleshooting guide
- ✅ Production deployment checklist
- ✅ Scalability roadmap

## 🎓 Key Concepts

### Balance Simplification Algorithm
**Core Idea:** Instead of tracking historical transactions, maintain directional balances that net out circular debts.

**Example:**
- A pays $100 for hotel → B owes A $50, C owes A $50
- B pays $60 for food (equal split) → A owes B $30
- Net result: B owes A $20 (instead of both directions)

**Interview Value:** Shows algorithm thinking, not just CRUD

### Three Split Types

1. **Equal Split** 
   - Divide amount equally among members
   - Simplest, most common case
   - Example: $300 hotel ÷ 3 people = $100 each

2. **Exact Amount Split**
   - Specify exact amount per person
   - Validates sum equals total
   - Example: A:$100, B:$80, C:$20 = $200

3. **Percentage Split**
   - Specify percentage per person
   - Validates percentages sum to 100%
   - Example: A:50%, B:30%, C:20% = 100%

## 🔗 Key Files to Study

### Backend Files (In Priority Order)

1. **src/services/BalanceService.js** ⭐
   - The core balance simplification algorithm
   - `updateBalance()` method is the magic
   - Shows algorithm thinking

2. **src/services/ExpenseService.js**
   - Handles three split types
   - Input validation
   - Calls BalanceService

3. **src/models/** (All 4 schemas)
   - Understand MongoDB structure
   - Compound index on Balance

4. **src/controllers/** (All 4 controllers)
   - HTTP request/response handling
   - Error handling

### Frontend Files (In Priority Order)

1. **src/components/AddExpenseForm.jsx** ⭐
   - Dynamic split input UI
   - Form validation
   - Shows React state management

2. **src/services/api.js**
   - Axios client
   - All API calls in one place

3. **src/pages/BalancesPage.jsx**
   - Displays balance data
   - Shows calculation

4. **src/components/** (All components)
   - Reusable component patterns
   - Styling with Tailwind

## 🎯 Interview Talking Points

### "Tell me about this project"
A full-stack expense sharing app like Splitwise. Backend is Express + MongoDB, frontend is React with Tailwind. Key feature is an algorithm that simplifies balances using directional netting.

### "What's challenging about it?"
The balance simplification algorithm. Need to handle net settlement when A owes B and B owes A - have to decide direction and amount. Also managing three different split types (equal, exact, percentage) with proper validation.

### "Why these tech choices?"
- Node.js: Single language full-stack
- MongoDB: Flexible schema for varying expense splits
- React Hooks: Simpler than Redux for this scale
- Tailwind: Fast development, great responsive design

### "How would you scale this?"
- Database sharding by groupId
- Redis caching for balances
- Message queues for heavy calculations
- Microservices for independent scaling

## 📚 Learning Path

### Beginner (Just understand what it does)
1. Read main [README.md](./README.md)
2. Read [QUICKSTART.md](./QUICKSTART.md)
3. Run the application
4. Click around the UI
5. Read [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)

### Intermediate (Understand the code)
1. Study [backend/README.md](./backend/README.md) 
2. Study [frontend/README.md](./frontend/README.md)
3. Read core algorithm in [BalanceService.js](./backend/src/services/BalanceService.js)
4. Trace data flow from UI → API → Database

### Advanced (Interview ready)
1. Deep dive [INTERVIEW_GUIDE.md](./INTERVIEW_GUIDE.md)
2. Study balance algorithm with examples
3. Understand scaling options
4. Practice explaining architecture
5. Review security & performance considerations

## ✅ Implementation Checklist

### Backend Implementation
- [x] MongoDB models with proper schemas
- [x] Service layer for business logic
- [x] Controllers for HTTP handling
- [x] Routes for all endpoints
- [x] Error handling middleware
- [x] Balance simplification algorithm
- [x] Input validation
- [x] Support for 3 split types

### Frontend Implementation
- [x] Reusable components
- [x] Page components with routing
- [x] API service layer
- [x] Tailwind CSS styling
- [x] Responsive design
- [x] Dynamic form UI
- [x] Error handling
- [x] Loading states

### Documentation Implementation
- [x] Main README with API specs
- [x] Backend documentation
- [x] Frontend documentation
- [x] Quick start guide
- [x] Interview preparation guide
- [x] Project summary
- [x] Environment setup guide
- [x] This index document

## 🎓 What You'll Learn

By studying this project:

✅ Full-stack development workflow
✅ REST API design principles  
✅ Database modeling with MongoDB
✅ React component architecture
✅ Algorithm design (balance simplification)
✅ System scaling considerations
✅ Production-ready code patterns
✅ Interview communication

## 🚀 Next Steps

1. **Read** [QUICKSTART.md](./QUICKSTART.md) (5 minutes)
2. **Setup** environment following [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md)
3. **Run** both backend and frontend servers
4. **Test** via UI and cURL commands
5. **Study** [INTERVIEW_GUIDE.md](./INTERVIEW_GUIDE.md) for deeper understanding
6. **Deploy** to production when ready

## 🔧 Development Workflow

```
┌─────────────┐
│   Backend   │  Port 5000
│  Express    │  node backend/src/index.js
└──────┬──────┘
       │
       │ HTTP REST API
       │
┌──────▼──────────────┐
│     Frontend        │  Port 3000
│  React App          │  npm start
│  http://localhost:3000
└─────────────────────┘
       │
       │ MongoDB queries
       │
┌──────▼───────────┐
│    MongoDB       │  Port 27017 (local)
│    Database      │  or Atlas (cloud)
└──────────────────┘
```

## 📞 Support & Issues

### If something doesn't work:

1. Check [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md) "Troubleshooting" section
2. Verify backend is running: `curl http://localhost:5000/health`
3. Check frontend is accessible: `http://localhost:3000`
4. See if MongoDB is connected (backend logs)
5. Check browser console for frontend errors

### Common Issues

**Port already in use**
→ See ENVIRONMENT_SETUP.md "Port Already in Use"

**MongoDB connection error**  
→ See ENVIRONMENT_SETUP.md "MongoDB Connection Error"

**CORS error**
→ See ENVIRONMENT_SETUP.md "CORS Error in Browser"

## 📝 File Reference

| File | Purpose | Read Time |
|------|---------|-----------|
| README.md | Main docs, API specs, algorithm | 15 min |
| QUICKSTART.md | 5-minute setup | 5 min |
| ENVIRONMENT_SETUP.md | Detailed environment setup | 10 min |
| backend/README.md | Backend architecture | 15 min |
| frontend/README.md | Frontend architecture | 15 min |
| INTERVIEW_GUIDE.md | Interview prep | 30 min |
| PROJECT_SUMMARY.md | Complete overview | 20 min |

**Total reading time: ~2 hours** for complete understanding

## 🎯 Success Criteria

Your setup is successful when:

✅ Backend server starts without errors
✅ Frontend app loads at http://localhost:3000
✅ Can create a user via cURL or Postman
✅ Can create a group and add members
✅ Can create an expense with equal/exact/percentage split
✅ Can view balances correctly calculated
✅ Can settle a debt
✅ UI matches screenshots in components

## 🏆 Project Features Showcase

### Feature 1: Dynamic Expense Form
- Changes UI based on split type
- Real-time validation
- Responsive design

### Feature 2: Balance Algorithm
- Automatic net settlement
- Handles circular debts
- Minimal transactions

### Feature 3: Multiple Split Types
- Equal split (divide equally)
- Exact amount (specify per person)
- Percentage split (specify percent)

### Feature 4: Clean UI
- Tailwind CSS styling
- Responsive layout
- Intuitive navigation

## 💡 Key Insights

1. **Balance Simplification is the Key**
   - Not just CRUD application
   - Shows algorithm thinking
   - Solves real problem elegantly

2. **Full-Stack Ownership**
   - Demonstrates ability to build complete features
   - From database schema to UI component
   - End-to-end thinking

3. **Production Mindset**
   - Error handling
   - Validation
   - Scalability thinking
   - Security considerations

4. **Communication**
   - Well-documented code
   - Multiple documentation levels
   - Interview-ready explanations

---

**Ready to get started?** → Go to [QUICKSTART.md](./QUICKSTART.md)

**Want to learn deeply?** → Start with [README.md](./README.md)

**Preparing for interview?** → Read [INTERVIEW_GUIDE.md](./INTERVIEW_GUIDE.md)

**Questions about backend?** → Check [backend/README.md](./backend/README.md)

**Questions about frontend?** → Check [frontend/README.md](./frontend/README.md)

---

Last updated: December 2024
