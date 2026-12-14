import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Camera, CheckCircle2, KeyRound, Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase, uploadMediaFile } from '../lib/supabase';

export default function AccountPage() {
  const { user, profile, isGuest, refreshProfile } = useAuth();

  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [profileStatus, setProfileStatus] = useState({ type: '', text: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState({ type: '', text: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setStudentId(profile.student_id_number || '');
      setAvatarUrl(profile.avatar_url || '');
    }
  }, [profile]);

  if (isGuest || !user) {
    return (
      <div className="mx-auto max-w-xl">
        <div className="card-surface p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <User className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-slate-900">Guest Preview Mode</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Create a student account or sign in to personalize your profile, upload an avatar, and
            sync your CBM progress across devices.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/login" className="btn-outline">
              Log In
            </Link>
            <Link to="/register" className="btn-primary">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    setProfileStatus({ type: '', text: '' });

    const { url, error } = await uploadMediaFile(file, 'avatars', { maxSizeMB: 2 });
    if (error || !url) {
      setProfileStatus({ type: 'error', text: error || 'Failed to upload image.' });
      setUploadingAvatar(false);
      return;
    }

    const { error: dbError } = await supabase
      .from('profiles')
      .update({ avatar_url: url })
      .eq('id', user.id);

    setUploadingAvatar(false);

    if (dbError) {
      setProfileStatus({ type: 'error', text: dbError.message });
    } else {
      setAvatarUrl(url);
      await refreshProfile();
      setProfileStatus({ type: 'success', text: 'Profile photo updated!' });
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (savingProfile || !supabase) return;

    setSavingProfile(true);
    setProfileStatus({ type: '', text: '' });

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim() || 'Student',
        student_id_number: studentId.trim(),
      })
      .eq('id', user.id);

    setSavingProfile(false);

    if (error) {
      setProfileStatus({ type: 'error', text: error.message });
    } else {
      await refreshProfile();
      setProfileStatus({ type: 'success', text: 'Account profile saved successfully.' });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (savingPassword || !supabase) return;

    setPasswordStatus({ type: '', text: '' });

    if (newPassword.length < 6) {
      setPasswordStatus({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    setSavingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSavingPassword(false);

    if (error) {
      setPasswordStatus({ type: 'error', text: error.message });
    } else {
      setNewPassword('');
      setConfirmPassword('');
      setPasswordStatus({ type: 'success', text: 'Password updated successfully.' });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="card-surface p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900">My Account</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your student profile information and security settings.
        </p>

        {/* Avatar Section */}
        <div className="mt-6 flex flex-wrap items-center gap-5 border-b border-slate-100 pb-6">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName}
              className="h-20 w-20 rounded-full border-4 border-blue-50 object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-2xl font-extrabold text-white">
              {(fullName || 'S')[0].toUpperCase()}
            </div>
          )}

          <div>
            <label className="btn-secondary cursor-pointer">
              <Camera className="h-4 w-4" />
              {uploadingAvatar ? 'Uploading...' : 'Change Photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                disabled={uploadingAvatar}
                className="hidden"
              />
            </label>
            <p className="mt-1.5 text-xs text-slate-500">JPG, PNG, or WebP · Max 2MB</p>
          </div>
        </div>

        {profileStatus.text && (
          <div
            className={`mt-5 flex items-center gap-2 rounded-xl border p-3.5 text-xs font-semibold ${
              profileStatus.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {profileStatus.type === 'error' ? (
              <AlertCircle className="h-4 w-4" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {profileStatus.text}
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Student ID / NIM
              </label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="Optional"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Email</label>
              <input
                type="email"
                disabled
                value={profile?.email || user.email || ''}
                className="input-field bg-slate-50 text-slate-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Account Role</label>
              <input
                type="text"
                disabled
                value={(profile?.role || 'student').toUpperCase()}
                className="input-field bg-slate-50 font-semibold text-blue-700"
              />
            </div>
          </div>

          <button type="submit" disabled={savingProfile} className="btn-primary">
            <Save className="h-4 w-4" />
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </section>

      {/* Security / Change Password */}
      <section className="card-surface p-6 sm:p-8">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
        </div>

        {passwordStatus.text && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl border p-3.5 text-xs font-semibold ${
              passwordStatus.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {passwordStatus.text}
          </div>
        )}

        <form onSubmit={handleChangePassword} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 6 characters"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <button type="submit" disabled={savingPassword} className="btn-outline">
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}