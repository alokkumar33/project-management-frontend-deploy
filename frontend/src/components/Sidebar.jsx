import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Users, 
  PlusCircle, 
  LogOut, 
  Shield, 
  User as UserIcon,
  CheckCircle2,
  Settings
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ProfileModal from './ProfileModal';

const Sidebar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const adminLinks = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Manage Tasks', path: '/admin/tasks', icon: CheckSquare },
    { name: 'Create Task', path: '/admin/create-task', icon: PlusCircle },
    { name: 'Team Members', path: '/admin/user', icon: Users },
  ];

  const userLinks = [
    { name: 'Dashboard', path: '/user/dashboard', icon: LayoutDashboard },
    { name: 'My Tasks', path: '/user/tasks', icon: CheckSquare },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 glass-panel min-h-screen flex flex-col justify-between p-4 border-r border-slate-800 shrink-0">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-3 py-4 border-b border-slate-800 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <CheckCircle2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white leading-tight">TeamSync</h1>
            <p className="text-xs text-slate-400 font-medium">Task & Collaboration</p>
          </div>
        </div>

        {/* Interactive User Badge / Profile Card */}
        <div className="px-3 mb-6">
          <div 
            onClick={() => setIsProfileOpen(true)}
            title="Click to manage profile & account settings"
            className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:bg-slate-800/90 hover:border-blue-500/40 cursor-pointer flex items-center justify-between gap-3 transition group"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <img 
                src={user?.profileImageUrl || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                alt={user?.name}
                className="w-9 h-9 rounded-full object-cover border border-slate-600 group-hover:border-blue-400 transition" 
              />
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-white truncate group-hover:text-blue-300 transition">{user?.name}</p>
                <span className={`inline-flex items-center gap-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                  isAdmin ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                }`}>
                  {isAdmin ? <Shield className="w-3 h-3" /> : <UserIcon className="w-3 h-3" />}
                  {user?.role}
                </span>
              </div>
            </div>
            <Settings className="w-4 h-4 text-slate-400 group-hover:text-white transition shrink-0" />
          </div>
        </div>

        {/* Navigation Section */}
        <div className="space-y-1">
          <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Main Menu</p>
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-semibold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Logout Footer */}
      <div className="pt-4 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Profile Modal */}
      <ProfileModal 
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)} 
      />
    </aside>
  );
};

export default Sidebar;
