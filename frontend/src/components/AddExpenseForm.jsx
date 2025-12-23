import React, { useState, useEffect } from 'react';
import { getAllUsers } from '../services/api';

export default function AddExpenseForm({ 
  groupId, 
  members = [], 
  onSubmit, 
  onCancel, 
  loading 
}) {
  const [paidBy, setPaidBy] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [splitType, setSplitType] = useState('EQUAL');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [exactSplits, setExactSplits] = useState([]);
  const [percentageSplits, setPercentageSplits] = useState([]);
  const [displayMembers, setDisplayMembers] = useState([]);

  // Helper to get member display name
  const getMemberName = (member) => {
    if (!member) return 'Unknown';
    if (typeof member === 'string') return member;
    if (member.name) return member.name;
    if (member.email) return member.email;
    return 'Unknown';
  };

  // Initialize display members and set first member as payer
  useEffect(() => {
    if (members && members.length > 0) {
      // Ensure all members have proper structure
      const processedMembers = members.map(m => {
        if (typeof m === 'string') {
          return { _id: m, name: m, email: m };
        }
        return {
          _id: m._id || m,
          name: m.name || m.email || m._id || 'Unknown',
          email: m.email || m.name || m._id || 'Unknown'
        };
      });
      setDisplayMembers(processedMembers);
      // Set first member as payer
      if (!paidBy && processedMembers[0]?._id) {
        setPaidBy(processedMembers[0]._id);
      }
      // Initialize EQUAL split with all members by default
      setSelectedMembers(processedMembers.map(m => m._id));
    }
  }, [members]);

  // Initialize split data when split type or members change
  useEffect(() => {
    if (!displayMembers || displayMembers.length === 0) return;

    if (splitType === 'EQUAL') {
      setSelectedMembers(displayMembers.map(m => m._id));
    } else if (splitType === 'EXACT') {
      setExactSplits(displayMembers.map(m => ({ userId: m._id, amount: 0 })));
    } else if (splitType === 'PERCENTAGE') {
      setPercentageSplits(displayMembers.map(m => ({ userId: m._id, percentage: 0 })));
    }
  }, [splitType, displayMembers]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!paidBy || !amount || !description) {
      alert('Please fill in all fields');
      return;
    }

    if (selectedMembers.length === 0 && splitType === 'EQUAL') {
      alert('Please select at least one member to split with');
      return;
    }

    let splitData = {};

    if (splitType === 'EQUAL') {
      splitData = { memberIds: selectedMembers };
    } else if (splitType === 'EXACT') {
      const validSplits = exactSplits.filter(s => s.amount > 0);
      if (validSplits.length === 0) {
        alert('Please enter amounts for at least one member');
        return;
      }
      splitData = { splits: validSplits };
    } else if (splitType === 'PERCENTAGE') {
      const validSplits = percentageSplits.filter(s => s.percentage > 0);
      if (validSplits.length === 0) {
        alert('Please enter percentages for at least one member');
        return;
      }
      splitData = { splits: validSplits };
    }

    onSubmit({
      paidBy,
      amount: parseFloat(amount),
      description,
      splitType,
      splitData
    });
  };

  const handleMemberToggle = (memberId) => {
    setSelectedMembers(prev =>
      prev.includes(memberId)
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  if (!displayMembers || displayMembers.length === 0) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Add Expense</h2>
          <p className="text-gray-600 mb-4">No members in this group yet. Add members first.</p>
          <button
            onClick={onCancel}
            className="w-full bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Add Expense</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Paid By */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Who Paid?
            </label>
            <select
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
            >
              <option value="">Select member</option>
              {displayMembers.map(member => (
                <option key={member._id} value={member._id}>
                  {getMemberName(member)}
                </option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Amount ($)
            </label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Dinner at restaurant"
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          {/* Split Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Split Type
            </label>
            <select
              value={splitType}
              onChange={(e) => setSplitType(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
            >
              <option value="EQUAL">Equal</option>
              <option value="EXACT">Exact Amount</option>
              <option value="PERCENTAGE">Percentage</option>
            </select>
          </div>

          {/* Split Details */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {splitType === 'EQUAL' ? 'Split Among' : `${splitType} Splits`}
            </label>

            {splitType === 'EQUAL' && (
              <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 p-3 rounded">
                {displayMembers.map(member => (
                  <label key={member._id} className="flex items-center cursor-pointer hover:bg-gray-50 p-1 rounded">
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(member._id)}
                      onChange={() => handleMemberToggle(member._id)}
                      className="w-4 h-4"
                    />
                    <span className="ml-2 text-gray-700">{getMemberName(member)}</span>
                  </label>
                ))}
              </div>
            )}

            {splitType === 'EXACT' && (
              <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 p-3 rounded">
                {displayMembers.map((member, idx) => (
                  <div key={member._id} className="flex items-center gap-2">
                    <span className="text-sm text-gray-600 w-28 truncate">{getMemberName(member)}</span>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={exactSplits[idx]?.amount || 0}
                      onChange={(e) => {
                        const newSplits = [...exactSplits];
                        if (!newSplits[idx]) {
                          newSplits[idx] = { userId: member._id, amount: 0 };
                        }
                        newSplits[idx] = { userId: member._id, amount: parseFloat(e.target.value) || 0 };
                        setExactSplits(newSplits);
                      }}
                      className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                    />
                    <span className="text-sm text-gray-500 w-4">$</span>
                  </div>
                ))}
              </div>
            )}

            {splitType === 'PERCENTAGE' && (
              <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 p-3 rounded">
                {displayMembers.map((member, idx) => (
                  <div key={member._id} className="flex items-center gap-2">
                    <span className="text-sm text-gray-600 w-28 truncate">{getMemberName(member)}</span>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0"
                      value={percentageSplits[idx]?.percentage || 0}
                      onChange={(e) => {
                        const newSplits = [...percentageSplits];
                        if (!newSplits[idx]) {
                          newSplits[idx] = { userId: member._id, percentage: 0 };
                        }
                        newSplits[idx] = { userId: member._id, percentage: parseFloat(e.target.value) || 0 };
                        setPercentageSplits(newSplits);
                      }}
                      className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                    />
                    <span className="text-sm text-gray-500 w-4">%</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
