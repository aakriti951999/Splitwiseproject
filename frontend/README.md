# Splitwise Frontend

React frontend for the Splitwise expense sharing application.

## Tech Stack
- **Framework**: React 18
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS
- **State Management**: React Hooks (useState, useEffect)

## Project Structure

```
src/
├── components/          # Reusable Components
│   ├── Navbar.jsx
│   ├── GroupCard.jsx
│   ├── ExpenseList.jsx
│   ├── AddExpenseForm.jsx
│   ├── BalanceCard.jsx
│   └── SettleForm.jsx
├── pages/              # Page Components (Full Pages)
│   ├── Dashboard.jsx
│   ├── GroupPage.jsx
│   └── BalancesPage.jsx
├── services/           # API Client
│   └── api.js
├── App.jsx             # Main App Component
├── index.js            # Entry Point
└── index.css           # Global Styles
```

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm start
```

App opens at `http://localhost:3000`

### 3. Build for Production
```bash
npm run build
```

## Component Documentation

### Navbar
Displays app title and navigation links.

**Props:**
- `currentUser`: Current logged-in user object

**Features:**
- Navigation to Dashboard and Balances
- Display current user name

### GroupCard
Displays a group as a clickable card.

**Props:**
- `group`: Group object with name, members, createdBy
- `onClick`: Optional click handler

**Features:**
- Shows group name
- Shows member count
- Clickable to navigate to group page

### ExpenseList
Lists all expenses in a group.

**Props:**
- `expenses`: Array of expense objects
- `currentUserId`: ID of current user

**Features:**
- Shows who paid and amount
- Shows split type
- Indicates if current user paid
- "No expenses" message when empty

### AddExpenseForm
Modal form to create new expense with dynamic splits.

**Props:**
- `groupId`: Group ID
- `members`: Array of group members
- `onSubmit`: Callback when form submitted
- `onCancel`: Callback when cancelled
- `loading`: Loading state

**Features:**
- Select who paid
- Enter amount and description
- Choose split type (Equal/Exact/Percentage)
- Dynamic split input UI based on split type
- Validation of inputs

**Split Types:**
- **Equal**: Checkboxes to select members to split among
- **Exact**: Input fields for exact amount per member
- **Percentage**: Input fields for percentage per member

### BalanceCard
Displays a single balance between two users.

**Props:**
- `fromUser`: User who owes (for "You Owe" view)
- `toUser`: User who is owed
- `amount`: Balance amount
- `type`: "owes" or "owed" to determine styling

**Features:**
- Red styling for debts
- Green styling for amounts owed to you
- Shows amount in large, clear format

### SettleForm
Form to settle a debt between two users.

**Props:**
- `balances`: Current user's balances
- `onSettle`: Callback with (fromUser, toUser, amount)
- `onCancel`: Callback when cancelled
- `loading`: Loading state

**Features:**
- Dropdown to select which debt to settle
- Input for settlement amount
- Submit/Cancel buttons

## Pages

### Dashboard
Main page showing all groups user is part of.

**Features:**
- List of groups as cards
- Create new group form
- Click group to view details

**State:**
- `groups`: Array of user's groups
- `loading`: Loading state
- `showCreateForm`: Toggle create form visibility
- `newGroupName`: Form input

**API Calls:**
- `getUserGroups(userId)` - Load groups
- `createGroup(name, userId)` - Create new group

### GroupPage
Detailed view of a single group.

**Features:**
- Show group members
- Add members to group
- List expenses
- Add new expense with modal
- All expense details

**State:**
- `group`: Current group object
- `expenses`: Group's expenses
- `loading`: Loading state
- `showAddExpense`: Toggle expense form
- `showAddMember`: Toggle member form

**API Calls:**
- `getGroup(groupId)` - Load group data
- `getGroupExpenses(groupId)` - Load expenses
- `createExpense(...)` - Add expense
- `addMemberToGroup(...)` - Add member

### BalancesPage
Shows all user's balances across all groups.

**Features:**
- Display net balance (overall owed/owing)
- List debts (you owe)
- List amounts owed to you
- Settle debts form
- Color-coded cards (red for debt, green for credit)

**State:**
- `balances`: User's balances
- `loading`: Loading state
- `showSettle`: Toggle settlement form

**API Calls:**
- `getUserBalances(userId)` - Load balances
- `settleBalance(...)` - Record payment

## API Service Layer

### api.js
Centralized Axios client for all backend API calls.

**Base Configuration:**
```javascript
const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});
```

**User Functions:**
- `createUser(name, email)`
- `getUser(userId)`
- `getAllUsers()`

**Group Functions:**
- `createGroup(name, createdBy)`
- `getGroup(groupId)`
- `addMemberToGroup(groupId, userId)`
- `getUserGroups(userId)`

**Expense Functions:**
- `createExpense(groupId, paidBy, amount, description, splitType, splitData)`
- `getGroupExpenses(groupId)`
- `getExpense(expenseId)`

**Balance Functions:**
- `getUserBalances(userId)`
- `settleBalance(fromUserId, toUserId, amount)`
- `getSimplifiedBalances(groupId)`

## Styling with Tailwind CSS

### Key Classes Used
- `bg-*`: Background colors
- `text-*`: Text colors and sizes
- `px-*/py-*`: Padding
- `mb-*/mt-*`: Margins
- `rounded*`: Border radius
- `shadow*/hover:shadow*`: Shadows
- `flex/grid`: Layout
- `space-*`: Gap between elements

### Color Scheme
- **Primary**: Blue (`bg-blue-600`)
- **Success**: Green (`bg-green-600`)
- **Alert**: Red (`bg-red-600`)
- **Neutral**: Gray (`bg-gray-100`)

### Responsive Design
- `md:`: Medium screens (768px+)
- `lg:`: Large screens (1024px+)
- Example: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`

## State Management

Uses React Hooks (no Redux needed for this app):

```javascript
// useState for component state
const [groups, setGroups] = useState([]);
const [loading, setLoading] = useState(false);

// useEffect for side effects
useEffect(() => {
  loadGroups();
}, [userId]); // dependency array
```

## Error Handling

### Frontend Error Pattern
```javascript
try {
  const data = await apiCall();
  setData(data);
} catch (error) {
  console.error('Error:', error);
  alert(error.response?.data?.message || 'Failed to load');
} finally {
  setLoading(false);
}
```

### User Feedback
- Alert dialogs for errors
- Loading spinners during async operations
- Disabled buttons while loading
- Success messages after operations

## Authentication (Currently Simplified)

Current implementation:
1. Auto-create/load user from localStorage
2. Store userId in localStorage
3. Pass userId to API calls

**For Production:**
- Implement JWT authentication
- Secure token storage
- Token refresh logic
- Protected routes

## Performance Optimization

### Already Implemented
- Component composition for reusability
- Props drilling minimized
- API calls in services layer
- Conditional rendering

### Future Improvements
- Memoization with `React.memo()` for expensive components
- useCallback hooks for stable function references
- Suspense for code splitting
- Context API for global state (if needed)
- Lazy loading with React Router

## Routing Structure

```javascript
<BrowserRouter>
  <Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/group/:groupId" element={<GroupPage />} />
    <Route path="/balances" element={<BalancesPage />} />
  </Routes>
</BrowserRouter>
```

## Local Storage

Stores:
- `userId`: Current user's ID

```javascript
localStorage.setItem('userId', user._id);
const userId = localStorage.getItem('userId');
```

## Development Workflow

### 1. Create Component
```javascript
// src/components/MyComponent.jsx
export default function MyComponent({ prop1, prop2 }) {
  return <div>Component JSX</div>;
}
```

### 2. Use in Page
```javascript
import MyComponent from '../components/MyComponent';

<MyComponent prop1={value1} prop2={value2} />
```

### 3. Style with Tailwind
```jsx
<div className="bg-blue-600 text-white px-4 py-2 rounded">
  Styled Content
</div>
```

### 4. Handle State
```javascript
const [state, setState] = useState(initialValue);
const [loading, setLoading] = useState(false);

useEffect(() => {
  loadData();
}, [dependency]);
```

## Common Issues & Solutions

### CORS Error
- Ensure backend is running on port 5000
- Backend has CORS enabled
- API_BASE_URL points to correct backend

### Page Not Found
- Check routing in App.jsx
- Verify route parameters match component props

### Data Not Loading
- Check browser DevTools Network tab
- Verify API calls in network tab
- Check backend logs for errors

### Styling Not Applied
- Rebuild Tailwind CSS: `npm start`
- Check class names are correct
- Verify tailwind.config.js includes src files

## Build & Deployment

### Build for Production
```bash
npm run build
```

Creates optimized build in `build/` directory.

### Deploy to Netlify/Vercel
```bash
# Connect Git repository to Netlify/Vercel
# Auto-deploys on push to main
```

### Environment Variables
Create `.env.local`:
```
REACT_APP_API_URL=http://localhost:5000/api
```

Use in code:
```javascript
const API_URL = process.env.REACT_APP_API_URL;
```

## Browser Support
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Testing

### Manual Testing Checklist
- [ ] Create user on first load
- [ ] Create group with multiple users
- [ ] Add members to group
- [ ] Create expense with equal split
- [ ] Create expense with exact split
- [ ] Create expense with percentage split
- [ ] View balances
- [ ] Settle debt
- [ ] Verify balance updates

### Unit Testing (Future)
```bash
npm test
```

## Accessibility

### Best Practices
- Semantic HTML elements
- ARIA labels where needed
- Keyboard navigation support
- Color contrast ratios met
- Form labels associated with inputs

## Support

For questions, refer to main README.md or backend README.md
