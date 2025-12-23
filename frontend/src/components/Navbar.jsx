import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar({ currentUser, onLogout }) {
  return (
    <nav className="bg-blue-600 text-white p-4 shadow-lg">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold">
          💰 Splitwise
        </Link>
        <div className="flex gap-6 items-center">
          <Link to="/" className="hover:bg-blue-700 px-3 py-2 rounded">
            Dashboard
          </Link>
          <Link to="/balances" className="hover:bg-blue-700 px-3 py-2 rounded">
            Balances
          </Link>
          {currentUser && (
            <div className="flex items-center gap-4">
              <div className="text-sm">
                <div className="font-semibold">{currentUser.name}</div>
                <div className="text-blue-200 text-xs">{currentUser.email}</div>
              </div>
              <button
                onClick={onLogout}
                className="bg-blue-700 hover:bg-blue-800 px-3 py-2 rounded text-sm font-semibold transition"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
