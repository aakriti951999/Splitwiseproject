import React from 'react';

export default function BalanceCard({ fromUser, toUser, amount, type }) {
  const isByMe = type === 'owes'; // I owe someone

  return (
    <div className={`p-4 rounded-lg border-l-4 ${
      isByMe 
        ? 'bg-red-50 border-red-500' 
        : 'bg-green-50 border-green-500'
    }`}>
      <p className={`text-sm font-semibold ${isByMe ? 'text-red-700' : 'text-green-700'}`}>
        {isByMe 
          ? `You owe ${toUser?.name || 'Unknown'}`
          : `${fromUser?.name || 'Unknown'} owes you`
        }
      </p>
      <p className={`text-2xl font-bold mt-2 ${isByMe ? 'text-red-600' : 'text-green-600'}`}>
        ${amount.toFixed(2)}
      </p>
    </div>
  );
}
