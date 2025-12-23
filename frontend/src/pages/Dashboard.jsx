import React, { useState, useEffect } from 'react';
import GroupCard from '../components/GroupCard';
import { getUserGroups, createGroup } from '../services/api';

export default function Dashboard({ currentUserId }) {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  useEffect(() => {
    loadGroups();
  }, [currentUserId]);

  const loadGroups = async () => {
    try {
      setLoading(true);
      const data = await getUserGroups(currentUserId);
      setGroups(data);
    } catch (error) {
      console.error('Error loading groups:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();

    if (!newGroupName.trim()) {
      alert('Group name is required');
      return;
    }

    try {
      const newGroup = await createGroup(newGroupName, currentUserId);
      setGroups([...groups, newGroup]);
      setNewGroupName('');
      setShowCreateForm(false);
    } catch (error) {
      console.error('Error creating group:', error);
      alert('Failed to create group');
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">My Groups</h1>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          {showCreateForm ? 'Cancel' : '+ New Group'}
        </button>
      </div>

      {showCreateForm && (
        <form onSubmit={handleCreateGroup} className="mb-6 p-4 bg-blue-50 rounded-lg">
          <input
            type="text"
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            placeholder="Group name (e.g., Trip to Vegas)"
            className="w-full border border-gray-300 rounded px-4 py-2 mb-3"
          />
          <div className="flex gap-3">
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            >
              Create Group
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="bg-gray-300 text-gray-800 px-6 py-2 rounded hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-center text-gray-500 py-8">Loading groups...</p>
      ) : groups.length === 0 ? (
        <p className="text-center text-gray-500 py-8">
          No groups yet. Create one to get started!
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map(group => (
            <GroupCard key={group._id} group={group} />
          ))}
        </div>
      )}
    </div>
  );
}
