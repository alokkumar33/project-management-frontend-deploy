import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Calendar, User, Paperclip } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const TaskModal = ({ isOpen, onClose, onSave, task, users }) => {
  const { token, API_BASE_URL } = useAuth();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Low',
    status: 'Pending',
    dueDate: '',
    assignedTo: [],
    todoChecklist: [],
    attachments: []
  });

  const [newCheckitem, setNewCheckitem] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'Low',
        status: task.status || 'Pending',
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        assignedTo: task.assignedTo ? task.assignedTo.map(u => typeof u === 'object' ? u._id : u) : [],
        todoChecklist: task.todoChecklist || [],
        attachments: task.attachments || []
      });
    }
  }, [task]);

  if (!isOpen) return null;

  const handleAddChecklist = () => {
    if (!newCheckitem.trim()) return;
    setFormData(prev => ({
      ...prev,
      todoChecklist: [...prev.todoChecklist, { title: newCheckitem.trim(), completed: false }]
    }));
    setNewCheckitem('');
  };

  const handleRemoveChecklist = (index) => {
    setFormData(prev => ({
      ...prev,
      todoChecklist: prev.todoChecklist.filter((_, i) => i !== index)
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadError('');
    setUploading(true);
    const fileFormData = new FormData();
    fileFormData.append('image', file);

    try {
      const res = await fetch(`${API_BASE_URL}/auth/upload-image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fileFormData
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload file');
      }
      if (data.imageUrl) {
        setFormData(prev => ({
          ...prev,
          attachments: [...prev.attachments, data.imageUrl]
        }));
      }
    } catch (err) {
      console.error('File upload error:', err);
      setUploadError(err.message || 'Failed to upload file');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="glass-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 border border-slate-700/80 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
          <h2 className="text-xl font-bold text-white">Edit Task</h2>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Task Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full glass-input rounded-xl px-4 py-2.5 text-sm"
              placeholder="e.g., Redesign Dashboard UI"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full glass-input rounded-xl px-4 py-2.5 text-sm"
              placeholder="Provide context and requirements..."
            />
          </div>

          {/* Grid: Priority, Status, Due Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full glass-input rounded-xl px-3 py-2 text-sm bg-slate-900"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full glass-input rounded-xl px-3 py-2 text-sm bg-slate-900"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Due Date</label>
              <input
                type="date"
                required
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full glass-input rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Assignees */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Assign Team Members</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto p-2 bg-slate-900/50 rounded-xl border border-slate-800">
              {users && users.map((u) => {
                const isSelected = formData.assignedTo.includes(u._id);
                return (
                  <button
                    key={u._id}
                    type="button"
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        assignedTo: isSelected
                          ? prev.assignedTo.filter(id => id !== u._id)
                          : [...prev.assignedTo, u._id]
                      }));
                    }}
                    className={`flex items-center gap-2 p-2 rounded-lg text-xs font-medium text-left transition ${
                      isSelected
                        ? 'bg-blue-600/30 text-blue-300 border border-blue-500/50'
                        : 'bg-slate-800/40 text-slate-400 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <img src={u.profileImageUrl} alt={u.name} className="w-5 h-5 rounded-full object-cover" />
                    <span className="truncate">{u.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Checklist Builder */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Subtasks / Checklist</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newCheckitem}
                onChange={(e) => setNewCheckitem(e.target.value)}
                placeholder="Add checklist item..."
                className="flex-1 glass-input rounded-xl px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={handleAddChecklist}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {formData.todoChecklist.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-xs">
                  <span className="text-slate-300">{item.title}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveChecklist(idx)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Attachments */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Attachments</label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-2 border border-slate-700">
                <Paperclip className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Upload File / Image'}
                <input type="file" onChange={handleFileUpload} className="hidden" accept="image/jpeg,image/png,image/gif,image/webp" />
              </label>
            </div>
            {uploadError && (
              <p className="text-xs text-red-400 mt-2">{uploadError}</p>
            )}

            {formData.attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.attachments.map((url, i) => (
                  <div key={i} className="relative group">
                    <img src={url} alt="attachment" className="w-14 h-14 object-cover rounded-lg border border-slate-700" />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, attachments: prev.attachments.filter((_, idx) => idx !== i) }))}
                      className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-semibold hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/30"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
