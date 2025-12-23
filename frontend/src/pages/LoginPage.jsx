import React, { useState } from 'react';
import { createUser, getUser } from '../services/api';

export default function LoginPage({ onLoginSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoUsers] = useState([
    { name: 'Alice Johnson', email: 'alice@splitwise.com' },
    { name: 'Bob Smith', email: 'bob@splitwise.com' },
    { name: 'Charlie Brown', email: 'charlie@splitwise.com' },
    { name: 'Diana Prince', email: 'diana@splitwise.com' }
  ]);

  const handleLoginExisting = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // Try to find user by email in localStorage
      const allUsersStr = localStorage.getItem('allUsers');
      const allUsers = allUsersStr ? JSON.parse(allUsersStr) : [];
      const existingUser = allUsers.find(u => u.email === email);

      if (existingUser) {
        localStorage.setItem('userId', existingUser._id);
        onLoginSuccess(existingUser);
      } else {
        setError('User not found. Please create a new account.');
      }
    } catch (err) {
      setError('Login failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const newUser = await createUser(name, email);
      
      // Store user in localStorage
      localStorage.setItem('userId', newUser._id);
      
      // Keep a list of all users for quick reference
      const allUsersStr = localStorage.getItem('allUsers');
      const allUsers = allUsersStr ? JSON.parse(allUsersStr) : [];
      const userExists = allUsers.some(u => u.email === email);
      if (!userExists) {
        allUsers.push(newUser);
        localStorage.setItem('allUsers', JSON.stringify(allUsers));
      }
      
      onLoginSuccess(newUser);
    } catch (err) {
      setError('Signup failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoUser = async (demoUser) => {
    setLoading(true);
    setError('');

    try {
      const newUser = await createUser(demoUser.name, demoUser.email);
      localStorage.setItem('userId', newUser._id);
      
      // Add to users list
      const allUsersStr = localStorage.getItem('allUsers');
      const allUsers = allUsersStr ? JSON.parse(allUsersStr) : [];
      const userExists = allUsers.some(u => u.email === demoUser.email);
      if (!userExists) {
        allUsers.push(newUser);
        localStorage.setItem('allUsers', JSON.stringify(allUsers));
      }
      
      onLoginSuccess(newUser);
    } catch (err) {
      setError('Failed to create demo user: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center px-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">💰</div>
          <h1 className="text-3xl font-bold text-gray-800">Splitwise</h1>
          <p className="text-gray-500 mt-2">Split expenses easily with friends</p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Mode Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          <button
            onClick={() => { setMode('signup'); setError(''); }}
            className={`flex-1 py-2 font-semibold transition ${
              mode === 'signup'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Sign Up
          </button>
          <button
            onClick={() => { setMode('login'); setError(''); }}
            className={`flex-1 py-2 font-semibold transition ${
              mode === 'login'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Login
          </button>
        </div>

        {/* Sign Up Form */}
        {mode === 'signup' && (
          <form onSubmit={handleSignup}>
            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., John Doe"
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
                disabled={loading}
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g., john@example.com"
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white font-semibold py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>
        )}

        {/* Login Form */}
        {mode === 'login' && (
          <form onSubmit={handleLoginExisting}>
            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-blue-600"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white font-semibold py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        )}

        {/* Quick Demo Users */}
        <div className="mt-8 pt-6 border-t">
          <p className="text-sm text-gray-600 font-semibold mb-3">Quick Start - Try a Demo User:</p>
          <div className="grid grid-cols-2 gap-2">
            {demoUsers.map((user, idx) => (
              <button
                key={idx}
                onClick={() => handleDemoUser(user)}
                disabled={loading}
                className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded transition disabled:opacity-50"
              >
                {user.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Continue as Guest */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            <button
              onClick={() => {
                const guestUser = {
                  _id: `guest_${Date.now()}`,
                  name: 'Guest User',
                  email: 'guest@splitwise.local',
                  isGuest: true
                };
                localStorage.setItem('userId', guestUser._id);
                onLoginSuccess(guestUser);
              }}
              className="text-blue-600 hover:underline font-semibold"
            >
              Continue as Guest
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
