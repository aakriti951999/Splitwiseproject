import React, { useState, useEffect } from 'react';
import BalanceCard from '../components/BalanceCard';
import SettleForm from '../components/SettleForm';
import { getUserBalances, settleBalance } from '../services/api';

export default function BalancesPage({ currentUserId }) {
  const [balances, setBalances] = useState({ userOwes: [], othersOwe: [] });
  const [loading, setLoading] = useState(true);
  const [showSettle, setShowSettle] = useState(false);

  useEffect(() => {
    loadBalances();
  }, [currentUserId]);

  const loadBalances = async () => {
    try {
      setLoading(true);
      const data = await getUserBalances(currentUserId);
      setBalances(data);
    } catch (error) {
      console.error('Error loading balances:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSettle = async (fromUserId, toUserId, amount) => {
    try {
      await settleBalance(fromUserId, toUserId, amount);
      alert('Settlement recorded successfully!');
      setShowSettle(false);
      loadBalances();
    } catch (error) {
      console.error('Error settling balance:', error);
      alert('Failed to settle balance');
    }
  };

  const totalOwed = balances.userOwes?.reduce((sum, b) => sum + b.amount, 0) || 0;
  const totalOwerYou = balances.othersOwe?.reduce((sum, b) => sum + b.amount, 0) || 0;
  const netBalance = totalOwerYou - totalOwed;

  if (loading) {
    return <p className="text-center py-8">Loading balances...</p>;
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Your Balances</h1>

      {/* Net Balance */}
      <div className={`p-6 rounded-lg shadow mb-8 text-white text-center ${
        netBalance > 0 ? 'bg-green-600' : netBalance < 0 ? 'bg-red-600' : 'bg-gray-600'
      }`}>
        <p className="text-lg mb-2">Net Balance</p>
        <p className="text-4xl font-bold">
          ${Math.abs(netBalance).toFixed(2)}
        </p>
        <p className="text-sm mt-2">
          {netBalance > 0
            ? 'You are owed overall'
            : netBalance < 0
            ? 'You owe overall'
            : 'All settled!'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* You Owe */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">You Owe</h2>
          {balances.userOwes?.length === 0 ? (
            <p className="text-gray-500 text-center py-8">You don't owe anyone</p>
          ) : (
            <div className="space-y-4">
              {balances.userOwes?.map(balance => (
                <BalanceCard
                  key={balance.toUser._id}
                  toUser={balance.toUser}
                  amount={balance.amount}
                  type="owes"
                />
              ))}
              <button
                onClick={() => setShowSettle(!showSettle)}
                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
              >
                {showSettle ? 'Cancel Settlement' : 'Settle a Debt'}
              </button>
            </div>
          )}
        </div>

        {/* Others Owe You */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">You Are Owed</h2>
          {balances.othersOwe?.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Nobody owes you</p>
          ) : (
            <div className="space-y-4">
              {balances.othersOwe?.map(balance => (
                <BalanceCard
                  key={balance.fromUser._id}
                  fromUser={balance.fromUser}
                  amount={balance.amount}
                  type="owed"
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Settlement Form */}
      {showSettle && (
        <div className="mt-8 flex justify-center">
          <SettleForm
            balances={balances}
            currentUserId={currentUserId}
            onSettle={handleSettle}
            onCancel={() => setShowSettle(false)}
            loading={false}
          />
        </div>
      )}
    </div>
  );
}
