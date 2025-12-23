import React from 'react';

export default function ExpenseList({ expenses, currentUserId }) {
  return (
    <div className="space-y-4">
      {expenses.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No expenses yet</p>
      ) : (
        expenses.map(expense => (
          <div key={expense._id} className="bg-white p-4 rounded-lg shadow">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold text-gray-800">{expense.description}</p>
                <p className="text-sm text-gray-600">
                  {expense.paidBy._id === currentUserId ? 'You paid' : `${expense.paidBy.name} paid`} 
                  {' '}${expense.amount.toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Split type: {expense.splitType}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-blue-600">${expense.amount.toFixed(2)}</p>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
