# Quick Start Guide

Get the Splitwise application up and running in 5 minutes.

## Prerequisites
- Node.js 14+ installed
- MongoDB running locally or cloud instance
- Two terminal windows/tabs

## Step 1: Backend Setup (Terminal 1)

```bash
cd backend
npm install
npm start
```

Expected output:
```
MongoDB connected
Server running on port 5000
```

## Step 2: Frontend Setup (Terminal 2)

```bash
cd frontend
npm install
npm start
```

Expected output:
- Browser opens automatically to `http://localhost:3000`
- "Splitwise" app loads with dashboard

## Step 3: Test the Application

### 1. Create Users (via Postman or cURL)

```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com"}'

curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Bob","email":"bob@example.com"}'

curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Charlie","email":"charlie@example.com"}'
```

Copy the returned `_id` values for each user.

### 2. Create a Group

```bash
curl -X POST http://localhost:5000/api/groups \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Vegas Trip",
    "createdBy":"<ALICE_ID>"
  }'
```

Copy the returned `_id` for the group.

### 3. Add Members to Group

```bash
curl -X POST http://localhost:5000/api/groups/<GROUP_ID>/members \
  -H "Content-Type: application/json" \
  -d '{"userId":"<BOB_ID>"}'

curl -X POST http://localhost:5000/api/groups/<GROUP_ID>/members \
  -H "Content-Type: application/json" \
  -d '{"userId":"<CHARLIE_ID>"}'
```

### 4. Create Expenses (Equal Split)

```bash
curl -X POST http://localhost:5000/api/expenses/<GROUP_ID>/expenses \
  -H "Content-Type: application/json" \
  -d '{
    "paidBy":"<ALICE_ID>",
    "amount":300,
    "description":"Hotel for 3 nights",
    "splitType":"EQUAL",
    "splitData":{
      "memberIds":["<ALICE_ID>","<BOB_ID>","<CHARLIE_ID>"]
    }
  }'
```

### 5. Create Expense (Percentage Split)

```bash
curl -X POST http://localhost:5000/api/expenses/<GROUP_ID>/expenses \
  -H "Content-Type: application/json" \
  -d '{
    "paidBy":"<BOB_ID>",
    "amount":200,
    "description":"Dinner",
    "splitType":"PERCENTAGE",
    "splitData":{
      "splits":[
        {"userId":"<ALICE_ID>","percentage":50},
        {"userId":"<BOB_ID>","percentage":30},
        {"userId":"<CHARLIE_ID>","percentage":20}
      ]
    }
  }'
```

### 6. Create Expense (Exact Amount Split)

```bash
curl -X POST http://localhost:5000/api/expenses/<GROUP_ID>/expenses \
  -H "Content-Type: application/json" \
  -d '{
    "paidBy":"<CHARLIE_ID>",
    "amount":100,
    "description":"Gas",
    "splitType":"EXACT",
    "splitData":{
      "splits":[
        {"userId":"<ALICE_ID>","amount":50},
        {"userId":"<BOB_ID>","amount":30},
        {"userId":"<CHARLIE_ID>","amount":20}
      ]
    }
  }'
```

## Step 4: View Results in App

### 1. Dashboard
- See "Vegas Trip" group created
- Click to open group page

### 2. Group Page
- See all 3 members listed
- View all 3 expenses
- Check who paid what

### 3. Balances
- Click "Balances" in navbar
- See "You Owe" and "You Are Owed"
- View net balance calculation
- Try to settle a debt

## Testing Checklist

- [x] Backend server running on port 5000
- [x] Frontend app running on port 3000
- [x] Created multiple users
- [x] Created group with members
- [x] Added 3 different expense types
- [x] Viewed balances
- [x] Settled a debt
- [x] Verified balance updates

## Quick API Testing with cURL

### Save these as scripts or use Postman

**Create User:**
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com"}'
```

**Get User:**
```bash
curl http://localhost:5000/api/users/<USER_ID>
```

**Get All Users:**
```bash
curl http://localhost:5000/api/users
```

**Get User's Balances:**
```bash
curl http://localhost:5000/api/balances/user/<USER_ID>
```

**Settle Balance:**
```bash
curl -X POST http://localhost:5000/api/balances/settle \
  -H "Content-Type: application/json" \
  -d '{
    "fromUserId":"<USER1_ID>",
    "toUserId":"<USER2_ID>",
    "amount":50
  }'
```

## Using the Frontend UI

### 1. Dashboard
- Click "+ New Group" to create group
- Enter group name
- Click group card to open

### 2. Group Page
- Click "+ Add Member" to add existing users
- Click "+ Add Expense" to create expense
- Select split type and configure splits
- View expense list

### 3. Balances Page
- See net balance at top
- View "You Owe" section
- View "You Are Owed" section
- Click "Settle a Debt" to record payment

## Troubleshooting

### Backend won't start
- Check if port 5000 is in use
- Verify MongoDB is running
- Check .env file configuration

### Frontend won't connect to backend
- Ensure backend is running on :5000
- Check CORS is enabled
- Clear browser cache

### Balances not updating
- Refresh the page
- Check browser console for errors
- Check backend logs

## Next Steps

1. **Explore Code**
   - Check `backend/src/services/BalanceService.js` for algorithm
   - Review `frontend/src/components/AddExpenseForm.jsx` for split logic

2. **Modify & Extend**
   - Add authentication with JWT
   - Implement notifications
   - Add receipt uploads
   - Create advanced reporting

3. **Deploy**
   - Deploy backend to Heroku/Railway
   - Deploy frontend to Netlify/Vercel
   - Use cloud MongoDB Atlas

## Common Commands

```bash
# Terminal 1 - Backend
cd backend
npm run dev          # With auto-reload
npm start            # Production

# Terminal 2 - Frontend
cd frontend
npm start            # Dev server
npm run build        # Production build
```

## Health Checks

**Backend Health:**
```bash
curl http://localhost:5000/health
# Response: { "status": "Server is running" }
```

**Frontend:**
- Opens at http://localhost:3000
- Should show Splitwise dashboard

## Database (MongoDB)

### View Collections

```javascript
// In MongoDB shell
use splitwise
db.users.find()
db.groups.find()
db.expenses.find()
db.balances.find()
```

## Need Help?

Refer to:
- `/backend/README.md` - Backend documentation
- `/frontend/README.md` - Frontend documentation
- `/README.md` - Main documentation with API specs
