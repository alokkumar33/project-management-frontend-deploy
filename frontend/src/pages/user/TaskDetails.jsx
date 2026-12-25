import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { useAuth } from '../../context/AuthContext';
import { 
  ArrowLeft, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  MessageSquare, 
  Paperclip, 
  User, 
  Shield, 
  Send, 
  AlertCircle,
  CheckSquare,
  FileText,
  ExternalLink
} from 'lucide-react';

const TaskDetails = () => {

  const { id } = useParams();
  const navigate = useNavigate();
  const { token, API_BASE_URL, user } = useAuth();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Comment state
  const [newComment, setNewComment] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState('');

  // Status updating state
  const [statusUpdating, setStatusUpdating] = useState(false);

  const fetchTaskDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch task details');
      }
      setTask(data);
    } catch (err) {
      console.error('Fetch Task Details Error:', err);
      setError(err.message || 'An error occurred while loading the task details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchTaskDetails();
    }
  }, [id, token]);

  // Handle status update
  const handleStatusChange = async (newStatus) => {
    if (!task) return;
    setStatusUpdating(true);
    try {
      const res = await fetch(`${API_BASE_URL}/tasks/${task._id}/status`, {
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
      setTask(prev => ({
        ...prev,
        status: data.task.status,
        progress: data.task.progress,
        todoChecklist: data.task.todoChecklist
      }));
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setStatusUpdating(false);
    }
  };

  // Handle checklist subtask toggle
  const handleToggleChecklist = async (index) => {
    if (!task) return;

    const updatedChecklist = task.todoChecklist.map((item, i) => 
      i === index ? { ...item, completed: !item.completed } : item
    );

    try {
      const res = await fetch(`${API_BASE_URL}/tasks/${task._id}/todo`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ todoChecklist: updatedChecklist })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to update subtask');
        return;
      }
      setTask(prev => ({
        ...prev,
        todoChecklist: data.task.todoChecklist,
        progress: data.task.progress,
        status: data.task.status
      }));
    } catch (err) {
      console.error('Failed to toggle checklist item:', err);
    }
  };

  // Handle adding new comment
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setCommentSubmitting(true);
    setCommentError('');

    try {
      const res = await fetch(`${API_BASE_URL}/tasks/${task._id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ text: newComment.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to post comment');
      }
      setTask(prev => ({
        ...prev,
        comments: data.comments
      }));
      setNewComment('');
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setCommentSubmitting(false);
    }
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-red-500/10 text-red-400 border-red-500/30';
      case 'Medium':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      default:
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'In Progress':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      default:
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    }
  };

  const isOverdue = task?.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed';

  const completedChecklistCount = task?.todoChecklist ? task.todoChecklist.filter(i => i.completed).length : 0;
  const totalChecklistCount = task?.todoChecklist ? task.todoChecklist.length : 0;
  const progressPercent = task?.progress || (totalChecklistCount > 0 ? Math.round((completedChecklistCount / totalChecklistCount) * 100) : 0);

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header 
          title="Task Overview" 
          subtitle="Detailed information, subtasks, attachments & team comments" 
        />

        <main className="p-6 overflow-y-auto space-y-6">
          {/* Top Bar: Back Button */}
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="p-16 text-center text-xs text-slate-400 glass-panel rounded-3xl border border-slate-800 flex flex-col items-center gap-3">
              <Clock className="w-8 h-8 text-blue-500 animate-spin" />
              <span>Fetching task details...</span>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="p-8 glass-panel rounded-3xl border border-red-500/30 text-center space-y-3">
              <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
              <h3 className="text-lg font-bold text-white">Task Could Not Be Loaded</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">{error}</p>
              <button
                onClick={() => navigate(-1)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
              >
                Return Back
              </button>
            </div>
          )}

          {/* Task Main Content */}
          {task && !loading && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column (Main Info & Checklist & Comments) */}
              <div className="lg:col-span-2 space-y-6">
                {/* Header Card */}
                <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className={`text-xs font-bold px-3 py-1 rounded-xl border ${getPriorityStyle(task.priority)}`}>
                      {task.priority} Priority
                    </span>

                    {/* Status Dropdown */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-medium">Status:</span>
                      <select
                        value={task.status}
                        disabled={statusUpdating}
                        onChange={(e) => handleStatusChange(e.target.value)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer focus:outline-none transition-colors ${getStatusStyle(task.status)}`}
                      >
                        <option value="Pending" className="bg-slate-900 text-amber-400">Pending</option>
                        <option value="In Progress" className="bg-slate-900 text-blue-400">In Progress</option>
                        <option value="Completed" className="bg-slate-900 text-emerald-400">Completed</option>
                      </select>
                    </div>
                  </div>

                  <h1 className="text-2xl font-extrabold text-white leading-snug">{task.title}</h1>

                  {/* Task Description */}
                  <div className="pt-2">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description</h4>
                    <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-slate-900/50 p-4 rounded-2xl border border-slate-800/80">
                      {task.description}
                    </p>
                  </div>
                </div>

                {/* Subtasks / Checklist Section */}
                <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-blue-400" /> Subtasks Checklist
                    </h3>
                    <span className="text-xs font-bold text-blue-400">
                      {completedChecklistCount}/{totalChecklistCount} ({progressPercent}%)
                    </span>
                  </div>

                  {/* Overall Progress Bar */}
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all duration-300 rounded-full"
                      style={{ width: `${progressPercent}%` }}
                    ></div>
                  </div>

                  {/* Checklist Items List */}
                  {totalChecklistCount > 0 ? (
                    <div className="space-y-2.5 pt-2">
                      {task.todoChecklist.map((item, idx) => (
                        <div 
                          key={item._id || idx}
                          onClick={() => handleToggleChecklist(idx)}
                          className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                            item.completed 
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-slate-300' 
                              : 'bg-slate-900/60 border-slate-800 text-white hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={item.completed}
                              onChange={() => {}} // Handled by parent div onClick
                              className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                            />
                            <span className={`text-xs font-medium ${item.completed ? 'line-through text-slate-400' : ''}`}>
                              {item.title}
                            </span>
                          </div>
                          {item.completed && (
                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                              Done
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">No subtasks defined for this task.</p>
                  )}
                </div>

                {/* Attachments Section */}
                {task.attachments && task.attachments.length > 0 && (
                  <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Paperclip className="w-5 h-5 text-blue-400" /> Task Attachments ({task.attachments.length})
                    </h3>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {task.attachments.map((url, i) => (
                        <a
                          key={i}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 p-2 hover:border-blue-500/50 transition block"
                        >
                          <img 
                            src={url} 
                            alt={`Attachment ${i + 1}`} 
                            className="w-full h-28 object-cover rounded-xl group-hover:scale-105 transition duration-300"
                          />
                          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 px-1">
                            <span className="truncate">File {i + 1}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-blue-400 group-hover:translate-x-0.5 transition" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Comments & Discussion Section */}
                <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-blue-400" /> Team Discussion & Comments
                  </h3>

                  {/* Add Comment Form */}
                  <form onSubmit={handleAddComment} className="space-y-3">
                    {commentError && (
                      <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium">
                        {commentError}
                      </div>
                    )}
                    <div className="relative">
                      <textarea
                        rows={3}
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write a comment or ask a question about this task..."
                        className="w-full glass-input rounded-2xl p-4 text-xs resize-none pr-12 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={commentSubmitting || !newComment.trim()}
                        className="absolute bottom-3 right-3 p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-40 transition shadow-lg shadow-blue-600/30"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </form>

                  {/* Comments List */}
                  <div className="space-y-4 pt-2">
                    {task.comments && task.comments.length > 0 ? (
                      task.comments.map((comment, i) => (
                        <div key={comment._id || i} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex gap-3">
                          <img 
                            src={comment.user?.profileImageUrl || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                            alt={comment.user?.name}
                            className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0" 
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-2 truncate">
                                <span className="text-xs font-bold text-white truncate">{comment.user?.name || 'User'}</span>
                                {comment.user?.role && (
                                  <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                                    {comment.user.role}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-500 shrink-0">
                                {new Date(comment.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                              {comment.text}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 italic text-center py-4">No comments yet. Start the conversation!</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column (Metadata Sidebar) */}
              <div className="space-y-6">
                {/* Due Date & Metadata Card */}
                <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Schedule & Details</h4>
                  
                  <div className="space-y-3">
                    <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-400" /> Due Date
                      </span>
                      <span className={`font-bold ${isOverdue ? 'text-red-400' : 'text-white'}`}>
                        {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        {isOverdue && <span className="ml-1.5 text-[9px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded">Late</span>}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-indigo-400" /> Created On
                      </span>
                      <span className="text-slate-200 font-medium">
                        {new Date(task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Creator Card */}
                <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Created By</h4>
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                    <img 
                      src={task.createdBy?.profileImageUrl || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                      alt={task.createdBy?.name}
                      className="w-10 h-10 rounded-full object-cover border border-slate-700" 
                    />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-white truncate">{task.createdBy?.name || 'Admin'}</p>
                      <p className="text-[10px] text-slate-400 truncate">{task.createdBy?.email}</p>
                    </div>
                  </div>
                </div>

                {/* Assigned Team Members Card */}
                <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Assigned Team</h4>
                    <span className="text-xs font-bold text-blue-400">{task.assignedTo?.length || 0} Members</span>
                  </div>

                  <div className="space-y-2">
                    {task.assignedTo && task.assignedTo.length > 0 ? (
                      task.assignedTo.map((member) => (
                        <div key={member._id} className="flex items-center gap-3 p-2.5 rounded-2xl bg-slate-900/60 border border-slate-800">
                          <img 
                            src={member.profileImageUrl || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                            alt={member.name}
                            className="w-8 h-8 rounded-full object-cover border border-slate-700" 
                          />
                          <div className="overflow-hidden">
                            <p className="text-xs font-semibold text-white truncate">{member.name}</p>
                            <p className="text-[10px] text-slate-400 truncate">{member.email}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 italic">No assignees</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default TaskDetails;
