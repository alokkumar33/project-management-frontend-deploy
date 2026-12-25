import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { useAuth } from '../../context/AuthContext';
import { Users, Mail, Trash2, CheckCircle2, Clock, TrendingUp, Shield } from 'lucide-react';

const ManageUsers = () => {
  const { token, API_BASE_URL } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/users/get-users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setUsers(data);
      }
    } catch (err) {
      console.error('Failed to fetch team members:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [token]);

  const handleDeleteUser = async (userId, name) => {
    if (!window.confirm(`Are you sure you want to remove ${name} from the workspace?`)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchUsers();
      }
    } catch (err) {
      console.error('Failed to delete user:', err);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header 
          title="Team Members Directory" 
          subtitle="View team workloads, task distribution, and account management" 
        />

        <main className="p-6 space-y-6 overflow-y-auto">
          {/* Header Bar */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-400" /> Active Team Members
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Total Registered Users: {users.length}</p>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs text-slate-400">Loading team members...</div>
          ) : users.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {users.map((member) => (
                <div key={member._id} className="glass-card p-6 rounded-3xl border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <img 
                          src={member.profileImageUrl || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                          alt={member.name}
                          className="w-12 h-12 rounded-2xl object-cover border border-slate-700 shadow-md" 
                        />
                        <div>
                          <h4 className="text-sm font-bold text-white">{member.name}</h4>
                          <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3" /> {member.email}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteUser(member._id, member.name)}
                        title="Remove User"
                        className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Role & Workload Stats */}
                    <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80 mb-4">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-slate-400">Assigned Tasks</span>
                        <span className="font-bold text-white">{member.totalTasks || 0} Total</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                        <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                          <span className="block text-amber-400 font-bold">{member.pendingTask || 0}</span>
                          <span className="text-slate-400 text-[10px]">Pending</span>
                        </div>
                        <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
                          <span className="block text-blue-400 font-bold">{member.inProgressTask || 0}</span>
                          <span className="text-slate-400 text-[10px]">Active</span>
                        </div>
                        <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                          <span className="block text-emerald-400 font-bold">{member.completedTask || 0}</span>
                          <span className="text-slate-400 text-[10px]">Done</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Joined: {new Date(member.createdAt).toLocaleDateString()}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-semibold uppercase text-[9px]">
                      {member.role}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 glass-panel rounded-3xl text-center border border-slate-800">
              <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h4 className="text-base font-bold text-white mb-1">No Team Members Found</h4>
              <p className="text-xs text-slate-400">Users will appear here once they register using the signup page.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ManageUsers;
