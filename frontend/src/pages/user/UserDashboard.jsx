import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import TaskCard from '../../components/TaskCard';
import { useAuth } from '../../context/AuthContext';
import { CheckSquare, Clock, CheckCircle2, TrendingUp, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UserDashboard = () => {
  const { user, token, API_BASE_URL } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUserDashboardData = async () => {
    try {
      const statsRes = await fetch(`${API_BASE_URL}/tasks/dashboard-stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const statsData = await statsRes.json();
      if (statsRes.ok) {
        setStats(statsData);
      }

      const tasksRes = await fetch(`${API_BASE_URL}/tasks`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const tasksData = await tasksRes.json();
      if (tasksRes.ok) {
        setTasks(tasksData.tasks || []);
      }
    } catch (err) {
      console.error('Failed to load user dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserDashboardData();
  }, [token]);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/tasks/${taskId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchUserDashboardData();
      }
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header 
          title={`Welcome back, ${user?.name || 'Developer'} 👋`} 
          subtitle="Your personal workspace dashboard & assigned tasks overview" 
        />

        <main className="p-6 space-y-6 overflow-y-auto">
          {/* Welcome Banner */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 bg-gradient-to-r from-indigo-950/40 via-blue-950/30 to-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" /> My Tasks Summary
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                You have <span className="text-amber-400 font-bold">{stats?.metrics?.pendingTasks || 0} pending</span> and <span className="text-blue-400 font-bold">{stats?.metrics?.inProgressTasks || 0} active</span> tasks assigned to you.
              </p>
            </div>

            <button
              onClick={() => navigate('/user/tasks')}
              className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-600/30 shrink-0"
            >
              View My Task List →
            </button>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">Total Assigned</p>
                <h4 className="text-2xl font-extrabold text-white mt-1">{stats?.metrics?.totalTasks || 0}</h4>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <CheckSquare className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">Pending</p>
                <h4 className="text-2xl font-extrabold text-amber-400 mt-1">{stats?.metrics?.pendingTasks || 0}</h4>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">In Progress</p>
                <h4 className="text-2xl font-extrabold text-blue-400 mt-1">{stats?.metrics?.inProgressTasks || 0}</h4>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">Completed</p>
                <h4 className="text-2xl font-extrabold text-emerald-400 mt-1">{stats?.metrics?.completedTasks || 0}</h4>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Priority Task Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Assigned Tasks</h3>
              <button
                onClick={() => navigate('/user/tasks')}
                className="text-xs font-semibold text-blue-400 hover:text-blue-300"
              >
                View All →
              </button>
            </div>

            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading assigned tasks...</div>
            ) : tasks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    isAdmin={false}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            ) : (
              <div className="p-12 glass-panel rounded-3xl text-center border border-slate-800">
                <CheckCircle2 className="w-12 h-12 text-emerald-500/50 mx-auto mb-3" />
                <h4 className="text-base font-bold text-white mb-1">No Assigned Tasks</h4>
                <p className="text-xs text-slate-400">You're all caught up! Enjoy your day.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default UserDashboard;
