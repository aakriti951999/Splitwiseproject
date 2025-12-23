import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ExpenseList from '../components/ExpenseList';
import AddExpenseForm from '../components/AddExpenseForm';
import { getGroup, getGroupExpenses, createExpense, addMemberToGroup, getAllUsers } from '../services/api';

export default function GroupPage({ currentUserId }) {
  const { groupId } = useParams();
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [selectedMember, setSelectedMember] = useState('');
  const [allUsers, setAllUsers] = useState([]);

  useEffect(() => {
    loadGroupData();
  }, [groupId, currentUserId]);

  const loadGroupData = async () => {
    try {
      setLoading(true);
      const groupData = await getGroup(groupId);
      setGroup(groupData);

      const expensesData = await getGroupExpenses(groupId);
      setExpenses(expensesData);

      // Load all users to show in member selection
      let usersData = [];
      try {
        usersData = await getAllUsers();
      } catch (err) {
        console.warn('Failed to fetch users from API');
      }

      // Also get users from localStorage
      const storedUsers = localStorage.getItem('allUsers');
      if (storedUsers) {
        const localUsers = JSON.parse(storedUsers);
        // Merge with API users, avoiding duplicates
        const merged = [...usersData];
        for (const localUser of localUsers) {
          if (!merged.some(u => u._id === localUser._id)) {
            merged.push(localUser);
          }
        }
        setAllUsers(merged);
      } else if (usersData.length > 0) {
        setAllUsers(usersData);
      }
    } catch (error) {
      console.error('Error loading group data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async (expenseData) => {
    try {
      const newExpense = await createExpense(
        groupId,
        expenseData.paidBy,
        expenseData.amount,
        expenseData.description,
        expenseData.splitType,
        expenseData.splitData
      );

      setExpenses([newExpense, ...expenses]);
      setShowAddExpense(false);

      // Reload group to reflect balance changes
      loadGroupData();
    } catch (error) {
      console.error('Error adding expense:', error);
      alert(error.response?.data?.message || 'Failed to add expense');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();

    if (!selectedMember) {
      alert('Please select a member');
      return;
    }

    try {
      const updatedGroup = await addMemberToGroup(groupId, selectedMember);
      setGroup(updatedGroup);
      setSelectedMember('');
      setShowAddMember(false);
    } catch (error) {
      console.error('Error adding member:', error);
      alert('Failed to add member');
    }
  };

  if (loading) {
    return <p className="text-center py-8">Loading...</p>;
  }

  if (!group) {
    return <p className="text-center py-8">Group not found</p>;
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{group.name}</h1>

        {/* Members Section */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-800">Members</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {group.members?.map(member => (
              <span
                key={member._id}
                className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
              >
                {member.name}
              </span>
            ))}
          </div>

          {!showAddMember ? (
            <button
              onClick={() => setShowAddMember(true)}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              + Add Member
            </button>
          ) : (
            <form onSubmit={handleAddMember} className="flex gap-2">
              <select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                className="flex-1 border border-gray-300 rounded px-3 py-2"
              >
                <option value="">Select user to add</option>
                {allUsers.map(user => {
                  // Don't show users already in the group
                  const isAlreadyMember = group.members?.some(m => m._id === user._id);
                  if (isAlreadyMember) return null;
                  
                  return (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.email})
                    </option>
                  );
                })}
              </select>
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowAddMember(false)}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded"
              >
                Cancel
              </button>
            </form>
          )}
        </div>

        {/* Add Expense Button */}
        <button
          onClick={() => setShowAddExpense(!showAddExpense)}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 mb-4"
        >
          {showAddExpense ? 'Cancel' : '+ Add Expense'}
        </button>
      </div>

      {/* Add Expense Form Modal */}
      {showAddExpense && (
        <AddExpenseForm
          groupId={groupId}
          members={group.members || []}
          onSubmit={handleAddExpense}
          onCancel={() => setShowAddExpense(false)}
          loading={false}
        />
      )}

      {/* Expenses Section */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Expenses</h2>
        <ExpenseList expenses={expenses} currentUserId={currentUserId} />
      </div>
    </div>
  );
}
