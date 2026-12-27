import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  FileText, 
  Calendar, 
  BarChart3, 
  LogOut 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { logout } = useAuth();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/jobs', label: 'Jobs', icon: Briefcase },
    { path: '/candidates', label: 'Candidates', icon: Users },
    { path: '/applications', label: 'Applications', icon: FileText },
    { path: '/interviews', label: 'Interviews', icon: Calendar },
    { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-16 md:w-64 bg-primary-900 text-white flex flex-col">
      <div className="hidden md:block p-6 border-b border-white/10">
        <p className="text-xl font-bold tracking-tight">ResumeTracker AI</p>
      </div>
      
      <nav className="flex-1 py-6 px-2 md:px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end
              aria-label={item.label}
              className={({ isActive }) => `flex items-center gap-3 px-3 md:px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={18} />
              <span className="hidden md:inline font-medium text-sm">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      
      <div className="p-2 md:p-4 border-t border-white/10">
        <button
          onClick={logout}
          aria-label="Sign out"
          className="flex items-center gap-3 px-3 md:px-4 py-3 w-full text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          <LogOut size={18} />
          <span className="hidden md:inline font-medium text-sm">Sign out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
