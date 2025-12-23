# Environment & Database Setup

Complete setup instructions for backend and frontend environments.

## Backend Environment Setup

### 1. MongoDB Installation

#### Option A: Local MongoDB (Mac/Linux)
```bash
# Install via Homebrew (Mac)
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Verify running
mongosh
```

#### Option B: Local MongoDB (Windows)
```bash
# Download from https://www.mongodb.com/try/download/community

# Run MongoDB service
net start MongoDB

# Connect
mongosh
```

#### Option C: MongoDB Atlas (Cloud - Recommended)
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free account
3. Create cluster
4. Add IP whitelist (allow 0.0.0.0/0 for development)
5. Create database user
6. Get connection string
7. Use in .env: `MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/splitwise`

### 2. Backend .env Configuration

Create `backend/.env`:
```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/splitwise
# OR
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/splitwise

# Logging (optional)
LOG_LEVEL=debug
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

**Dependencies installed:**
- express (web framework)
- mongoose (MongoDB ORM)
- cors (cross-origin requests)
- dotenv (environment variables)
- express-async-errors (async error handling)

### 4. Start Backend Server

```bash
# Development (watch mode)
npm run dev

# Production
npm start
```

**Expected output:**
```
MongoDB connected
Server running on port 5000
```

**Health check:**
```bash
curl http://localhost:5000/health
# Response: { "status": "Server is running" }
```

## Frontend Environment Setup

### 1. Node.js Installation

#### Mac
```bash
brew install node
```

#### Windows
Download from https://nodejs.org/ (LTS version)

#### Verify
```bash
node --version
npm --version
```

### 2. Frontend .env Configuration (Optional)

Create `frontend/.env.local`:
```env
# Backend API URL
REACT_APP_API_URL=http://localhost:5000/api
```

Note: The frontend `api.js` currently hardcodes the URL, so this is optional.

### 3. Install Frontend Dependencies

```bash
cd frontend
npm install
```

**Dependencies installed:**
- react (UI library)
- react-dom (React rendering)
- react-router-dom (routing)
- axios (HTTP client)
- tailwindcss (styling)
- autoprefixer (CSS processing)

### 4. Start Frontend Development Server

```bash
npm start
```

**Expected behavior:**
- Browser opens to http://localhost:3000
- Splitwise app loads with dashboard
- Hot reload on file changes

## Database Schema Setup

### Create Database Manually

```javascript
// In mongosh terminal
use splitwise

// Create collections (optional - Mongoose auto-creates)
db.createCollection("users")
db.createCollection("groups")
db.createCollection("expenses")
db.createCollection("balances")

// Create indexes for performance
db.balances.createIndex({ fromUser: 1, toUser: 1 }, { unique: true })
db.users.createIndex({ email: 1 }, { unique: true })
db.expenses.createIndex({ groupId: 1 })
db.groups.createIndex({ members: 1 })

// Verify
db.getCollectionNames()
```

### Seed Sample Data

```bash
# Create a file: backend/seed.js
```

```javascript
// seed.js - Run once to populate sample data
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Group = require('./src/models/Group');
const Expense = require('./src/models/Expense');

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    // Create users
    const alice = await User.create({
      name: 'Alice',
      email: 'alice@example.com'
    });

    const bob = await User.create({
      name: 'Bob',
      email: 'bob@example.com'
    });

    const charlie = await User.create({
      name: 'Charlie',
      email: 'charlie@example.com'
    });

    console.log('✅ Users created');

    // Create group
    const group = await Group.create({
      name: 'Vegas Trip',
      createdBy: alice._id,
      members: [alice._id, bob._id, charlie._id]
    });

    console.log('✅ Group created');

    // Create expense
    const expense = await Expense.create({
      groupId: group._id,
      paidBy: alice._id,
      amount: 300,
      description: 'Hotel',
      splitType: 'EQUAL',
      splits: [
        { userId: alice._id, amount: 100 },
        { userId: bob._id, amount: 100 },
        { userId: charlie._id, amount: 100 }
      ]
    });

    console.log('✅ Sample data seeded');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seedDatabase();
```

Run seed:
```bash
node backend/seed.js
```

## Database Management Commands

### Mongosh Commands

```javascript
// Connect to database
mongosh

// Use database
use splitwise

// View collections
show collections

// View all users
db.users.find()

// View all groups
db.groups.find()

// Find specific user
db.users.findOne({ email: 'alice@example.com' })

// Count documents
db.expenses.countDocuments()

// Delete all data (CAUTION!)
db.users.deleteMany({})
db.groups.deleteMany({})
db.expenses.deleteMany({})
db.balances.deleteMany({})

// View indexes
db.balances.getIndexes()

// View collection stats
db.expenses.stats()

// Export data
// (In terminal, not mongosh)
mongoexport --db splitwise --collection users --out users.json

// Import data
mongoimport --db splitwise --collection users --file users.json
```

## Development Tools Setup

### 1. REST Client for Testing

#### Option A: Postman
- Download from https://www.postman.com/downloads/
- Import provided API collection
- Test all endpoints

#### Option B: Thunder Client (VS Code Extension)
```
1. Open VS Code
2. Extensions → Search "Thunder Client"
3. Install
4. Test APIs within editor
```

#### Option C: Insomnia
- Download from https://insomnia.rest/
- Similar to Postman
- Lightweight alternative

### 2. Database Client

#### MongoDB Compass (GUI)
```bash
# Download from https://www.mongodb.com/products/compass

# Or install via Homebrew
brew install mongodb-compass
```

Features:
- Visual database browser
- Query builder
- Document editor
- Performance stats

#### VS Code Extension: MongoDB for VS Code
```
1. Extensions → Search "MongoDB"
2. Install official MongoDB extension
3. Connect to cluster
4. Browse collections
```

### 3. Browser DevTools

#### For Frontend Debugging
```
1. Right-click → Inspect Element
2. Console tab (errors, logs)
3. Network tab (API calls)
4. Storage tab (localStorage)
5. React DevTools extension
```

#### React DevTools Extension
```
Chrome: https://chrome.google.com/webstore/
Search "React Developer Tools"
Install

Firefox: Similar process via addons.mozilla.org
```

## Testing the APIs

### Using Postman

1. Create new Collection "Splitwise"
2. Create requests for each endpoint:

```
POST http://localhost:5000/api/users
Body (JSON):
{
  "name": "Test User",
  "email": "test@example.com"
}
```

### Using cURL (Terminal)

```bash
# Create user
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com"}'

# Get user (replace USER_ID)
curl http://localhost:5000/api/users/USER_ID

# Create group
curl -X POST http://localhost:5000/api/groups \
  -H "Content-Type: application/json" \
  -d '{"name":"Trip","createdBy":"USER_ID"}'
```

### Using Frontend UI

1. Navigate to http://localhost:3000
2. Automatically creates demo user
3. Create group via "+ New Group" button
4. Add expense via "+ Add Expense"
5. Check balances via "Balances" nav link

## Troubleshooting Setup Issues

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017

Solution:
- Check MongoDB is running: mongosh
- Verify MONGODB_URI in .env
- Use MongoDB Atlas if local fails
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000

Solution (Mac/Linux):
lsof -i :5000
kill -9 <PID>

Solution (Windows PowerShell):
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process -Force

Solution (change port):
Edit .env: PORT=5001
```

### CORS Error in Browser
```
Error: Access to XMLHttpRequest blocked by CORS policy

Solution:
- Backend running on :5000
- Frontend running on :3000
- CORS enabled in Express app
- Check firewall settings
```

### Module Not Found
```
Error: Cannot find module 'express'

Solution:
cd backend
npm install

# or
npm install express mongoose cors dotenv
```

### Tailwind Styles Not Applying
```
Solution:
1. npm start (rebuilds Tailwind)
2. Check public/index.html exists
3. Verify src/index.css imported in App.jsx
4. Restart dev server
```

## Environment-Specific Configuration

### Development (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/splitwise
LOG_LEVEL=debug
```

### Staging (.env.staging)
```env
NODE_ENV=staging
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@staging-cluster.mongodb.net/splitwise
LOG_LEVEL=info
```

### Production (.env.production)
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@prod-cluster.mongodb.net/splitwise
LOG_LEVEL=warn
```

## Continuous Development Setup

### Use nodemon for Auto-reload

Backend is configured with nodemon:
```bash
npm run dev

# Watches for changes and restarts server
```

### React Auto-reload

Frontend auto-reloads with:
```bash
npm start

# Hot reload on file changes
```

### VS Code Settings

Create `.vscode/settings.json`:
```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

## Security Best Practices for Development

### Never Commit .env Files
```
Ensure .gitignore contains:
.env
.env.local
.env.production
node_modules/
```

### Use Different Credentials per Environment
```
Development: localhost with no auth
Staging: Cloud DB with strong password
Production: Different stronger password
```

### Limit Database Access in Development
```
Allow only your IP in MongoDB Atlas
0.0.0.0/0 only for local dev
```

## Performance Monitoring

### Monitor Backend

```javascript
// Add to backend/src/index.js
if (process.env.NODE_ENV === 'development') {
  console.time('Request');
  
  app.use((req, res, next) => {
    console.time(`${req.method} ${req.path}`);
    res.on('finish', () => {
      console.timeEnd(`${req.method} ${req.path}`);
    });
    next();
  });
}
```

### Monitor Frontend

Browser DevTools Network tab:
- See API response times
- Check payload sizes
- Identify slow endpoints

## Quick Reference Commands

```bash
# Backend
cd backend
npm install           # Install dependencies
npm start            # Start server
npm run dev          # Start with auto-reload

# Frontend
cd frontend
npm install          # Install dependencies
npm start            # Start dev server
npm run build        # Build for production

# Database
mongosh              # Connect to MongoDB
use splitwise        # Select database
show collections     # List collections
db.users.find()      # View all users

# Testing APIs
curl http://localhost:5000/health    # Backend health check
curl http://localhost:3000           # Frontend check
```

## Getting Help

### Check Logs

**Backend logs:**
```bash
# See console output from "npm start"
# Add console.log() for debugging
```

**Browser logs:**
```
DevTools → Console → See errors
DevTools → Network → See API calls
```

### Common Issues

1. **API returns 500**: Check backend console logs
2. **Frontend blank page**: Check browser console errors
3. **Balances wrong**: Verify balance algorithm logic
4. **No data in MongoDB**: Check if seed script ran

## Next: Quick Start

Now run `QUICKSTART.md` for step-by-step testing!
