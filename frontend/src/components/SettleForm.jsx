import React, { useState, useEffect } from 'react';

export default function SettleForm({ balances, onSettle, onCancel, loading, currentUserId }) {
  const [selectedDebt, setSelectedDebt] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedBalance, setSelectedBalance] = useState(null);

  // Update amount when balance is selected
  useEffect(() => {
    if (selectedDebt && balances.userOwes) {
      const [debtKey] = selectedDebt.split('|');
      const balance = balances.userOwes.find(b => b.toUser._id === debtKey);
      setSelectedBalance(balance);
      setAmount('');
    }
  }, [selectedDebt, balances]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!selectedDebt || !amount) {
      alert('Please select a debt and enter amount');
      return;
    }

    const amountValue = parseFloat(amount);
    if (!selectedBalance || amountValue > selectedBalance.amount) {
      alert(`Amount cannot exceed ${selectedBalance?.amount.toFixed(2)}`);
      return;
    }

    const [toUserId] = selectedDebt.split('|');
    onSettle(currentUserId, toUserId, amountValue);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg max-w-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Settle Debt</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Select Debt */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Which debt do you want to settle?
          </label>
          <select
            value={selectedDebt}
            onChange={(e) => setSelectedDebt(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
          >
            <option value="">Select a debt</option>
            {balances.userOwes?.map(balance => (
              <option 
                key={balance.toUser._id} 
                value={`${balance.toUser._id}|${balance.amount}`}
              >
                You owe {balance.toUser.name || balance.toUser.email} ${balance.amount.toFixed(2)}
              </option>
            ))}
          </select>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Settlement Amount ($)
            {selectedBalance && (
              <span className="text-gray-500 text-sm ml-2">
                (max: ${selectedBalance.amount.toFixed(2)})
              </span>
            )}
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
            className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            disabled={loading || !selectedDebt}
          >
            {loading ? 'Settling...' : 'Settle'}
          </button>
        </div>
      </form>
    </div>
  );
}
