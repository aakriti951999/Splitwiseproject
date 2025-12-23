import React from 'react';
import { Link } from 'react-router-dom';

export default function GroupCard({ group, onClick }) {
  return (
    <Link to={`/group/${group._id}`}>
      <div 
        onClick={onClick}
        className="bg-white p-4 rounded-lg shadow hover:shadow-lg cursor-pointer transition"
      >
        <h3 className="text-lg font-semibold text-gray-800">{group.name}</h3>
        <p className="text-gray-600 text-sm">
          Members: {group.members?.length || 0}
        </p>
        <p className="text-gray-500 text-xs mt-2">
          Created by: {group.createdBy?.name}
        </p>
      </div>
    </Link>
  );
}
