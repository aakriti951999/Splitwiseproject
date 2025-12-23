import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import GroupPage from './pages/GroupPage';
import BalancesPage from './pages/BalancesPage';
import LoginPage from './pages/LoginPage';
import { getUser } from './services/api';
import './index.css';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeUser();
  }, []);

  const initializeUser = async () => {
    try {
      const storedUserId = localStorage.getItem('userId');
      
      if (storedUserId && !storedUserId.startsWith('guest_')) {
        try {
          const user = await getUser(storedUserId);
          setCurrentUser(user);
        } catch (err) {
          // User not found in backend, clear storage and show login
          localStorage.removeItem('userId');
          setCurrentUser(null);
        }
      } else if (storedUserId && storedUserId.startsWith('guest_')) {
        // It's a guest user
        setCurrentUser({
          _id: storedUserId,
          name: 'Guest User',
          email: 'guest@splitwise.local',
          isGuest: true
        });
      }
    } catch (error) {
      console.error('Error initializing user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('userId', user._id);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('userId');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <p className="text-lg text-gray-600">Loading...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-gray-100">
        <Navbar currentUser={currentUser} onLogout={handleLogout} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Dashboard currentUserId={currentUser._id} />} />
            <Route path="/group/:groupId" element={<GroupPage currentUserId={currentUser._id} />} />
            <Route path="/balances" element={<BalancesPage currentUserId={currentUser._id} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
