import { useEffect, useState } from 'react';
import { Camera, Edit3, Plus, Trash2, UsersRound, X } from 'lucide-react';
import { supabase, uploadMediaFile } from '../../lib/supabase';

const EMPTY_MEMBER = {
  id: null,
  name: '',
  role_title: '',
  nim_or_info: '',
  bio: '',
  photo_url: '',
  display_order: 1,
};

export default function AdminTeam() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_MEMBER);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadMembers = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('team_members')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    setMembers(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const openCreate = () => {
    setForm({ ...EMPTY_MEMBER, display_order: members.length + 1 });
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEdit = (m) => {
    setForm({
      id: m.id,
      name: m.name || '',
      role_title: m.role_title || '',
      nim_or_info: m.nim_or_info || '',
      bio: m.bio || '',
      photo_url: m.photo_url || '',
      display_order: m.display_order ?? 1,
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMsg('');
    const { url, error } = await uploadMediaFile(file, 'team', { maxSizeMB: 2 });
    setUploading(false);

    if (error || !url) {
      setErrorMsg(error || 'Failed to upload photo.');
    } else {
      setForm((prev) => ({ ...prev, photo_url: url }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving || !supabase) return;

    if (!form.name.trim() || !form.role_title.trim()) {
      setErrorMsg('Member Name and Role Title are required.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      role_title: form.role_title.trim(),
      nim_or_info: form.nim_or_info.trim(),
      bio: form.bio.trim(),
      photo_url: form.photo_url.trim(),
      display_order: Number(form.display_order) || 0,
    };

    setSaving(true);
    setErrorMsg('');

    let error = null;
    if (form.id) {
      const res = await supabase.from('team_members').update(payload).eq('id', form.id);
      error = res.error;
    } else {
      const res = await supabase.from('team_members').insert(payload);
      error = res.error;
    }

    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setModalOpen(false);
    loadMembers();
  };

  const handleDelete = async (m) => {
    if (!supabase) return;
    if (!window.confirm(`Remove "${m.name}" from About Us?`)) return;
    const { error } = await supabase.from('team_members').delete().eq('id', m.id);
    if (error) alert(error.message);
    else loadMembers();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">About Us · Team Manager</h1>
          <p className="mt-1 text-sm text-slate-600">
            Add, edit, reorder, or remove unlimited team members and upload their photos.
          </p>
        </div>

        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Team Member
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card-surface h-56 animate-pulse" />
          ))}
        </div>
      ) : members.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <UsersRound className="mx-auto h-10 w-10 text-blue-500" />
          <p className="mt-3 text-sm font-semibold text-slate-700">No team members yet.</p>
          <button type="button" onClick={openCreate} className="btn-primary mt-4">
            Add First Member
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => {
            const initials = (m.name || 'M')
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((s) => s[0].toUpperCase())
              .join('');

            return (
              <div key={m.id} className="card-surface flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
                      Order #{m.display_order}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(m)}
                        className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(m)}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-col items-center text-center">
                    {m.photo_url ? (
                      <img
                        src={m.photo_url}
                        alt={m.name}
                        className="h-20 w-20 rounded-full border-4 border-blue-50 object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-xl font-extrabold text-white">
                        {initials}
                      </div>
                    )}
                    <h3 className="mt-3 text-base font-bold text-slate-900">{m.name}</h3>
                    <p className="text-xs font-bold text-blue-600">{m.role_title}</p>
                    {m.nim_or_info && (
                      <p className="mt-0.5 text-xs text-slate-500">{m.nim_or_info}</p>
                    )}
                    {m.bio && (
                      <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                        {m.bio}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Member Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
          <form
            onSubmit={handleSave}
            className="card-surface flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                {form.id ? 'Edit Team Member' : 'Add Team Member'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              {errorMsg && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  {errorMsg}
                </div>
              )}

              {/* Photo Upload Preview */}
              <div className="flex items-center gap-4">
                {form.photo_url ? (
                  <img
                    src={form.photo_url}
                    alt="Preview"
                    className="h-16 w-16 rounded-full border-2 border-blue-100 object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <Camera className="h-6 w-6" />
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <label className="btn-secondary cursor-pointer px-3 py-1.5 text-xs">
                      <Camera className="h-3.5 w-3.5" />
                      {uploading ? 'Uploading...' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoUpload}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                    {form.photo_url && (
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, photo_url: '' }))}
                        className="text-xs font-bold text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">JPG, PNG, WebP · Max 2MB</p>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Nadia Putri"
                  className="input-field"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Role / Position *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.role_title}
                    onChange={(e) => setForm((prev) => ({ ...prev, role_title: e.target.value }))}
                    placeholder="e.g., Content Creator"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.display_order}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, display_order: e.target.value }))
                    }
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  NIM / Department / Class
                </label>
                <input
                  type="text"
                  value={form.nim_or_info}
                  onChange={(e) => setForm((prev) => ({ ...prev, nim_or_info: e.target.value }))}
                  placeholder="e.g., English Education · NIM 220104001"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Short Bio</label>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
                  placeholder="Brief description of contribution..."
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
                Cancel
              </button>
              <button type="submit" disabled={saving || uploading} className="btn-primary">
                {saving ? 'Saving...' : form.id ? 'Update Member' : 'Add Member'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}