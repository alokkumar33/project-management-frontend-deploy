import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import TaskCard from '../../components/TaskCard';
import { useAuth } from '../../context/AuthContext';
import { CheckSquare, Filter, Search, Clock, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MyTask = () => {
  const { token, API_BASE_URL, user } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [statusSummary, setStatusSummary] = useState({ all: 0, pending: 0, inProgress: 0, completed: 0 });
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMyTasks = async () => {
    setLoading(true);
    setError('');
    try {
      let url = `${API_BASE_URL}/tasks?status=${statusFilter}&priority=${priorityFilter}`;
      if (searchQuery.trim()) {
        url += `&search=${encodeURIComponent(searchQuery.trim())}`;
      }
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load your tasks');
      }
      setTasks(data.tasks || []);
      if (data.statusSummary) {
        setStatusSummary(data.statusSummary);
      }
    } catch (err) {
      console.error('Fetch My Tasks Error:', err);
      setError(err.message || 'An error occurred while fetching tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTasks();
  }, [statusFilter, priorityFilter, searchQuery, token]);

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
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to update status');
        return;
      }
      // Refresh tasks list
      fetchMyTasks();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header 
          title="My Tasks" 
          subtitle="View and manage tasks assigned specifically to you"
          onSearch={setSearchQuery}
          searchValue={searchQuery}
        />

        <main className="p-6 space-y-6 overflow-y-auto">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <button
              onClick={() => setStatusFilter('All')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                statusFilter === 'All' 
                  ? 'bg-blue-600/20 border-blue-500 shadow-lg shadow-blue-500/10' 
                  : 'glass-card border-slate-800 hover:border-slate-700'
              }`}
            >
              <span className="text-xs font-semibold text-slate-400">All Tasks</span>
              <p className="text-2xl font-extrabold text-white mt-1">{statusSummary.all}</p>
            </button>

            <button
              onClick={() => setStatusFilter('Pending')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                statusFilter === 'Pending' 
                  ? 'bg-amber-500/20 border-amber-500 shadow-lg shadow-amber-500/10' 
                  : 'glass-card border-slate-800 hover:border-slate-700'
              }`}
            >
              <span className="text-xs font-semibold text-slate-400">Pending</span>
              <p className="text-2xl font-extrabold text-amber-400 mt-1">{statusSummary.pending}</p>
            </button>

            <button
              onClick={() => setStatusFilter('In Progress')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                statusFilter === 'In Progress' 
                  ? 'bg-blue-500/20 border-blue-500 shadow-lg shadow-blue-500/10' 
                  : 'glass-card border-slate-800 hover:border-slate-700'
              }`}
            >
              <span className="text-xs font-semibold text-slate-400">In Progress</span>
              <p className="text-2xl font-extrabold text-blue-400 mt-1">{statusSummary.inProgress}</p>
            </button>

            <button
              onClick={() => setStatusFilter('Completed')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                statusFilter === 'Completed' 
                  ? 'bg-emerald-500/20 border-emerald-500 shadow-lg shadow-emerald-500/10' 
                  : 'glass-card border-slate-800 hover:border-slate-700'
              }`}
            >
              <span className="text-xs font-semibold text-slate-400">Completed</span>
              <p className="text-2xl font-extrabold text-emerald-400 mt-1">{statusSummary.completed}</p>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                <Filter className="w-4 h-4 text-blue-400" /> Filter Tasks:
              </div>

              {/* Status Select */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="glass-input rounded-xl px-3 py-1.5 text-xs bg-slate-900 text-slate-200 cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              {/* Priority Select */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="glass-input rounded-xl px-3 py-1.5 text-xs bg-slate-900 text-slate-200 cursor-pointer"
              >
                <option value="All">All Priorities</option>
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
              </select>
            </div>

            <button
              onClick={fetchMyTasks}
              title="Refresh Task List"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Task Grid / Content */}
          {loading ? (
            <div className="p-16 text-center text-xs text-slate-400 flex flex-col items-center gap-3">
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
              <span>Loading your task workflow...</span>
            </div>
          ) : tasks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
            <div className="p-16 glass-panel rounded-3xl text-center border border-slate-800">
              <CheckSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h4 className="text-base font-bold text-white mb-1">No Tasks Found</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                {searchQuery || statusFilter !== 'All' || priorityFilter !== 'All'
                  ? 'No assigned tasks match your current filter criteria. Try clearing your filters.'
                  : "You don't have any tasks assigned to you yet."}
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default MyTask;
