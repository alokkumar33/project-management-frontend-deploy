import React, { useState } from 'react';
import { Bell, Search, Sparkles, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ProfileModal from './ProfileModal';

const Header = ({ title, subtitle, onSearch, searchValue }) => {
  const { user } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <header className="glass-panel sticky top-0 z-30 px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          {title}
        </h2>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        {onSearch && (
          <div className="relative min-w-[240px] hidden sm:block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchValue || ''}
              onChange={(e) => onSearch(e.target.value)}
              className="w-full glass-input pl-9 pr-4 py-1.5 text-xs rounded-xl focus:outline-none"
            />
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            System Live
          </div>

          <button className="relative p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700/50 transition">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full"></span>
          </button>

          <button
            onClick={() => setIsProfileOpen(true)}
            title="My Profile"
            className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-blue-500/50 transition"
          >
            <img
              src={user?.profileImageUrl || "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
              alt={user?.name}
              className="w-7 h-7 rounded-full object-cover border border-slate-600"
            />
          </button>
        </div>
      </div>

      <ProfileModal 
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)} 
      />
    </header>
  );
};

export default Header;
