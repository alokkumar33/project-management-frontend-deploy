import React from 'react';
import { Calendar, CheckCircle2, Clock, MessageSquare, Paperclip, MoreVertical, Trash2, Edit3, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TaskCard = ({ task, onStatusChange, onDelete, onEdit, isAdmin }) => {
  const navigate = useNavigate();

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'Medium':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default:
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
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

  const formattedDueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'No Date';

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed';

  const completedChecklistCount = task.todoChecklist ? task.todoChecklist.filter(i => i.completed).length : 0;
  const totalChecklistCount = task.todoChecklist ? task.todoChecklist.length : 0;
  const progressPercent = task.progress || (totalChecklistCount > 0 ? Math.round((completedChecklistCount / totalChecklistCount) * 100) : 0);

  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-800 flex flex-col justify-between hover:shadow-xl hover:shadow-blue-500/5 transition-all">
      <div>
        {/* Header Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${getPriorityStyle(task.priority)}`}>
            {task.priority} Priority
          </span>

          <div className="flex items-center gap-2">
            <select
              value={task.status}
              onChange={(e) => onStatusChange && onStatusChange(task._id, e.target.value)}
              className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border cursor-pointer focus:outline-none transition-colors ${getStatusStyle(task.status)}`}
            >
              <option value="Pending" className="bg-slate-900 text-amber-400">Pending</option>
              <option value="In Progress" className="bg-slate-900 text-blue-400">In Progress</option>
              <option value="Completed" className="bg-slate-900 text-emerald-400">Completed</option>
            </select>
          </div>
        </div>

        {/* Title & Description */}
        <h3 
          onClick={() => navigate(`/user/task-details/${task._id}`)}
          className="text-base font-bold text-white mb-1.5 cursor-pointer hover:text-blue-400 transition-colors line-clamp-1"
        >
          {task.title}
        </h3>
        <p className="text-xs text-slate-400 mb-4 line-clamp-2 leading-relaxed">
          {task.description}
        </p>

        {/* Progress Bar (if checklist exists) */}
        {totalChecklistCount > 0 && (
          <div className="mb-4">
            <div className="flex justify-between items-center text-[11px] text-slate-400 font-medium mb-1">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> Subtasks
              </span>
              <span>{completedChecklistCount}/{totalChecklistCount} ({progressPercent}%)</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Card Footer Info & Actions */}
      <div>
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3 text-xs text-slate-400">
          <div className={`flex items-center gap-1.5 font-medium ${isOverdue ? 'text-red-400' : 'text-slate-400'}`}>
            <Calendar className="w-3.5 h-3.5" />
            <span>{formattedDueDate}</span>
            {isOverdue && <span className="text-[10px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-bold">Late</span>}
          </div>

          <div className="flex items-center gap-3">
            {task.attachments && task.attachments.length > 0 && (
              <span className="flex items-center gap-1 text-slate-400 text-xs">
                <Paperclip className="w-3.5 h-3.5" />
                {task.attachments.length}
              </span>
            )}

            {task.comments && task.comments.length > 0 && (
              <span className="flex items-center gap-1 text-slate-400 text-xs">
                <MessageSquare className="w-3.5 h-3.5" />
                {task.comments.length}
              </span>
            )}
          </div>
        </div>

        {/* Assigned Users Avatar Stack & Action buttons */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center -space-x-2 overflow-hidden">
            {task.assignedTo && task.assignedTo.length > 0 ? (
              task.assignedTo.map((userItem, idx) => (
                <img
                  key={userItem._id || idx}
                  src={userItem.profileImageUrl || "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
                  alt={userItem.name}
                  title={userItem.name}
                  className="w-7 h-7 rounded-full border-2 border-slate-900 object-cover"
                />
              ))
            ) : (
              <span className="text-[11px] text-slate-500 italic">Unassigned</span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => navigate(`/user/task-details/${task._id}`)}
              title="View Details"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <Eye className="w-4 h-4" />
            </button>

            {isAdmin && (
              <>
                {onEdit && (
                  <button
                    onClick={() => onEdit(task)}
                    title="Edit Task"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}

                {onDelete && (
                  <button
                    onClick={() => onDelete(task._id)}
                    title="Delete Task"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
