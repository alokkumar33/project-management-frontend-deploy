import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { useAuth } from '../../context/AuthContext';
import { 
  CheckSquare, 
  Clock, 
  CheckCircle2, 
  Users, 
  TrendingUp, 
  PlusCircle, 
  AlertCircle,
  ArrowUpRight,
  Shield
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TaskCard from '../../components/TaskCard';

const Dashboard = () => {
  const { token, API_BASE_URL } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/tasks/dashboard-stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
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
        fetchStats();
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header 
          title="Admin Overview Dashboard" 
          subtitle="Real-time performance metrics and team task monitoring" 
        />

        <main className="p-6 space-y-6 overflow-y-auto">
          {/* Quick Action Banner */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-slate-900/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Shield className="w-5 h-5 text-blue-400" />
                <h3 className="text-lg font-bold text-white">Project Control Center</h3>
              </div>
              <p className="text-xs text-slate-300">
                Track active tasks, monitor workload distribution, and manage team assignments seamless.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/admin/create-task')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-600/30 flex items-center gap-2 transition"
              >
                <PlusCircle className="w-4 h-4" /> Create New Task
              </button>
              <button
                onClick={() => navigate('/admin/user')}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center gap-2 transition"
              >
                <Users className="w-4 h-4" /> Manage Team
              </button>
            </div>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">Total Tasks</p>
                <h4 className="text-2xl font-extrabold text-white mt-1">{stats?.metrics?.totalTasks || 0}</h4>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <CheckSquare className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">Pending</p>
                <h4 className="text-2xl font-extrabold text-amber-400 mt-1">{stats?.metrics?.pendingTasks || 0}</h4>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">In Progress</p>
                <h4 className="text-2xl font-extrabold text-blue-400 mt-1">{stats?.metrics?.inProgressTasks || 0}</h4>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">Completed</p>
                <h4 className="text-2xl font-extrabold text-emerald-400 mt-1">{stats?.metrics?.completedTasks || 0}</h4>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400">Team Members</p>
                <h4 className="text-2xl font-extrabold text-indigo-400 mt-1">{stats?.metrics?.totalTeamMembers || 0}</h4>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Users className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Section: Priority Breakdown & Completion Progress */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white">Task Completion Rate</h3>
                <span className="text-xs text-blue-400 font-bold">{stats?.metrics?.completionRate || 0}% Done</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden mb-6">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 transition-all duration-500 rounded-full"
                  style={{ width: `${stats?.metrics?.completionRate || 0}%` }}
                ></div>
              </div>

              {/* Priority Pills */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                  <span className="text-xs text-slate-400 font-medium">High Priority</span>
                  <p className="text-xl font-extrabold text-red-400 mt-1">{stats?.priorityBreakdown?.high || 0}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                  <span className="text-xs text-slate-400 font-medium">Medium Priority</span>
                  <p className="text-xl font-extrabold text-amber-400 mt-1">{stats?.priorityBreakdown?.medium || 0}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                  <span className="text-xs text-slate-400 font-medium">Low Priority</span>
                  <p className="text-xl font-extrabold text-emerald-400 mt-1">{stats?.priorityBreakdown?.low || 0}</p>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white mb-2">Shortcuts</h3>
                <p className="text-xs text-slate-400 mb-4">Fast navigation to essential workspace tasks.</p>

                <div className="space-y-2.5">
                  <button
                    onClick={() => navigate('/admin/tasks')}
                    className="w-full p-3 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/50 flex items-center justify-between text-xs font-semibold text-slate-200 transition group"
                  >
                    <span className="flex items-center gap-2">
                      <CheckSquare className="w-4 h-4 text-blue-400" /> View All Tasks
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-400 transition" />
                  </button>

                  <button
                    onClick={() => navigate('/admin/create-task')}
                    className="w-full p-3 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/50 flex items-center justify-between text-xs font-semibold text-slate-200 transition group"
                  >
                    <span className="flex items-center gap-2">
                      <PlusCircle className="w-4 h-4 text-emerald-400" /> Assign New Task
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 transition" />
                  </button>

                  <button
                    onClick={() => navigate('/admin/user')}
                    className="w-full p-3 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/50 flex items-center justify-between text-xs font-semibold text-slate-200 transition group"
                  >
                    <span className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-indigo-400" /> Member Workloads
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Tasks Grid */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Recent Team Tasks</h3>
              <button
                onClick={() => navigate('/admin/tasks')}
                className="text-xs font-semibold text-blue-400 hover:text-blue-300"
              >
                View All →
              </button>
            </div>

            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading dashboard stats...</div>
            ) : stats?.recentTasks && stats.recentTasks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stats.recentTasks.map((t) => (
                  <TaskCard
                    key={t._id}
                    task={t}
                    isAdmin={true}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            ) : (
              <div className="p-8 glass-panel rounded-2xl text-center text-xs text-slate-400 border border-slate-800">
                No tasks created yet. Click "Create New Task" to start!
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
