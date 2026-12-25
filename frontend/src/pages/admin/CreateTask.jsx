import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Calendar, User, Paperclip, CheckSquare, ArrowLeft } from 'lucide-react';

const CreateTask = () => {
  const { token, API_BASE_URL } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Low');
  const [dueDate, setDueDate] = useState('');
  const [assignedTo, setAssignedTo] = useState([]);
  const [todoChecklist, setTodoChecklist] = useState([]);
  const [newCheckitem, setNewCheckitem] = useState('');
  const [attachments, setAttachments] = useState([]);
  
  const [users, setUsers] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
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
        console.error('Failed to load users:', err);
      }
    };
    fetchUsers();
  }, [token]);

  const handleAddChecklist = () => {
    if (!newCheckitem.trim()) return;
    setTodoChecklist(prev => [...prev, { title: newCheckitem.trim(), completed: false }]);
    setNewCheckitem('');
  };

  const handleRemoveChecklist = (index) => {
    setTodoChecklist(prev => prev.filter((_, i) => i !== index));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setError('');
    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch(`${API_BASE_URL}/auth/upload-image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload attachment');
      }
      if (data.imageUrl) {
        setAttachments(prev => [...prev, data.imageUrl]);
      }
    } catch (err) {
      console.error('Failed to upload file:', err);
      setError(err.message || 'Failed to upload attachment');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const toggleUserAssignment = (userId) => {
    setAssignedTo(prev => 
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title || !description || !dueDate) {
      setError('Please fill in Title, Description, and Due Date');
      return;
    }

    if (assignedTo.length === 0) {
      setError('Please assign at least one team member');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/tasks/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          priority,
          dueDate,
          assignedTo,
          todoChecklist,
          attachments
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create task');
      }

      navigate('/admin/tasks');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header 
          title="Create New Task" 
          subtitle="Assign tasks, set priorities, build checklists, and collaborate" 
        />

        <main className="p-6 overflow-y-auto max-w-4xl mx-auto w-full">
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => navigate('/admin/tasks')}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-white">Task Details & Assignment</h3>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Task Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Implement Stripe Payment Gateway Integration"
                className="w-full glass-input rounded-2xl px-4 py-3 text-sm"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Description *</label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail the objectives, technical context, and expected outcome..."
                className="w-full glass-input rounded-2xl px-4 py-3 text-sm"
              />
            </div>

            {/* Priority & Due Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Priority Level</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full glass-input rounded-2xl px-4 py-2.5 text-sm bg-slate-900"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Due Date *</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full glass-input rounded-2xl px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            {/* Assignees */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Assign Team Members *</label>
              {users.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {users.map((u) => {
                    const isSelected = assignedTo.includes(u._id);
                    return (
                      <div
                        key={u._id}
                        onClick={() => toggleUserAssignment(u._id)}
                        className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition ${
                          isSelected
                            ? 'bg-blue-600/20 border-blue-500 text-white'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <img src={u.profileImageUrl} alt={u.name} className="w-8 h-8 rounded-full object-cover border border-slate-700" />
                          <div>
                            <p className="text-xs font-bold text-white">{u.name}</p>
                            <p className="text-[10px] text-slate-400">{u.email}</p>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                        />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No team members registered yet.</p>
              )}
            </div>

            {/* Subtasks Checklist */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Subtasks Checklist</label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newCheckitem}
                  onChange={(e) => setNewCheckitem(e.target.value)}
                  placeholder="e.g., Write unit tests for API endpoints"
                  className="flex-1 glass-input rounded-2xl px-4 py-2.5 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddChecklist}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-2xl flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Item
                </button>
              </div>

              {todoChecklist.length > 0 && (
                <div className="space-y-2">
                  {todoChecklist.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs">
                      <span className="text-slate-200 font-medium">{item.title}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveChecklist(idx)}
                        className="text-red-400 hover:text-red-300 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Attachments */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Attachments</label>
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:bg-slate-800 transition">
                <Paperclip className="w-4 h-4 text-blue-400" />
                {uploading ? 'Uploading...' : 'Upload File / Screenshot'}
                <input type="file" onChange={handleFileUpload} className="hidden" accept="image/jpeg,image/png,image/gif,image/webp" />
              </label>

              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-3 mt-3">
                  {attachments.map((url, i) => (
                    <img key={i} src={url} alt="attachment" className="w-16 h-16 object-cover rounded-xl border border-slate-700" />
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/admin/tasks')}
                className="px-6 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition disabled:opacity-50"
              >
                {submitting ? 'Creating Task...' : 'Publish & Assign Task'}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default CreateTask;
