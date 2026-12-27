import React from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-end px-4 md:px-8 sticky top-0 z-10">
      <div className="text-right">
        <p className="text-sm font-medium text-gray-900">{user.name}</p>
        <p className="text-xs text-gray-500 capitalize">{user.role.replace('_', ' ')}</p>
      </div>
    </header>
  );
};

export default Navbar;
