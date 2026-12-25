import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Camera, User as UserIcon, Mail, Shield, Key, LogOut, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ProfileModal = ({ isOpen, onClose }) => {
  const { user, token, updateUser, logout, isAdmin, API_BASE_URL } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [profileImageUrl, setProfileImageUrl] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setProfileImageUrl(user.profileImageUrl || 'https://cdn-icons-png.flaticon.com/512/149/149071.png');
    }
  }, [user, isOpen]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/jpg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid image format. Please select a JPEG, PNG, GIF, or WebP image.');
      return;
    }

    // Validate size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size exceeds 5MB limit.');
      return;
    }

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
        throw new Error(data.error || 'Failed to upload profile image');
      }
      if (data.imageUrl) {
        setProfileImageUrl(data.imageUrl);
        // Persist immediately to backend and user context
        const updateRes = await fetch(`${API_BASE_URL}/auth/update-profile`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ profileImageUrl: data.imageUrl })
        });
        const updatedData = await updateRes.json();
        if (!updateRes.ok) {
          throw new Error(updatedData.error || 'Image uploaded, but failed to save to profile');
        }
        updateUser({ profileImageUrl: updatedData.profileImageUrl || data.imageUrl });
        setSuccess('Profile image updated successfully!');
      }
    } catch (err) {
      console.error('Image upload error:', err);
      setError(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim()) {
      setError('Full name cannot be empty');
      return;
    }

    if (newPassword || currentPassword || confirmPassword) {
      if (!currentPassword) {
        setError('Please enter your current password to change password.');
        return;
      }
      if (newPassword.length < 6) {
        setError('New password must be at least 6 characters long.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('New password and confirm password do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const updatePayload = {
        name: name.trim(),
        profileImageUrl
      };

      if (newPassword) {
        updatePayload.currentPassword = currentPassword;
        updatePayload.newPassword = newPassword;
      }

      const res = await fetch(`${API_BASE_URL}/auth/update-profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updatePayload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update profile');
      }

      // Update AuthContext state
      updateUser({
        name: data.name,
        profileImageUrl: data.profileImageUrl
      });

      // Update local modal form state immediately
      setName(data.name || name);
      if (data.profileImageUrl) {
        setProfileImageUrl(data.profileImageUrl);
      }

      setSuccess('Profile updated successfully!');
      
      // Auto-hide success message after 4 seconds while keeping modal open
      setTimeout(() => {
        setSuccess('');
      }, 4000);

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Error updating profile');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    onClose();
    navigate('/login');
  };

  const modalContent = (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Full screen backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Centered Modal Card Container */}
      <div className="glass-panel w-full max-w-lg max-h-[85vh] rounded-3xl border border-slate-700/80 shadow-2xl relative z-10 flex flex-col overflow-hidden animate-fade-in my-auto">
        {/* Sticky Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-slate-900/60 shrink-0">
          <div className="flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold text-white">Profile & Account Settings</h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Container with Scrollable Body */}
        <form onSubmit={handleSaveProfile} className="flex flex-col min-h-0 flex-1">
          <div className="p-6 overflow-y-auto space-y-5 flex-1">
            {/* Feedback Banners */}
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* Profile Photo & Summary Card */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="relative group shrink-0">
                <img
                  src={profileImageUrl}
                  alt={user?.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-blue-500/50 shadow-md"
                />
                <label className="absolute inset-0 bg-slate-950/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer text-white">
                  <Camera className="w-5 h-5" />
                  <input 
                    type="file" 
                    onChange={handleImageUpload} 
                    accept="image/jpeg,image/png,image/gif,image/webp" 
                    className="hidden" 
                  />
                </label>
                {uploading && (
                  <span className="absolute -bottom-4 text-[9px] text-blue-400 font-bold whitespace-nowrap left-1/2 -translate-x-1/2">
                    Uploading...
                  </span>
                )}
              </div>

              <div className="overflow-hidden flex-1">
                <h3 className="text-base font-bold text-white truncate">{user?.name}</h3>
                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                    isAdmin 
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                      : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  }`}>
                    {isAdmin ? <Shield className="w-3 h-3" /> : <UserIcon className="w-3 h-3" />}
                    {user?.role}
                  </span>
                </div>
              </div>
            </div>

            {/* Profile Information */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Profile Information</h4>
              
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1 flex justify-between">
                  <span>Email Address</span>
                  <span className="text-[10px] text-slate-500">(Read-Only)</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    readOnly
                    disabled
                    value={user?.email || ''}
                    className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs bg-slate-900/80 text-slate-400 cursor-not-allowed border-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1 flex justify-between">
                  <span>Assigned Account Role</span>
                  <span className="text-[10px] text-slate-500">(Non-Transferable)</span>
                </label>
                <div className="relative">
                  <Shield className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={user?.role ? user.role.toUpperCase() : 'USER'}
                    className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs bg-slate-900/80 text-slate-400 cursor-not-allowed border-slate-800 font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Security & Password Section */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Key className="w-4 h-4 text-blue-400" /> Security & Password
              </h4>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full glass-input rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Actions Footer */}
          <div className="px-6 py-4 border-t border-slate-800/80 bg-slate-900/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold flex items-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting || uploading}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/30 flex items-center gap-1.5 transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {submitting ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default ProfileModal;
