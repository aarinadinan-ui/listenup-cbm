import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  EyeOff,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase, uploadMediaFile } from '../../lib/supabase';

function createEmptyQuestion(index) {
  const categories = ['Character', 'Moral', 'Comprehension'];
  return {
    key: `q${index + 1}`,
    category: categories[index] || 'Comprehension',
    prompt: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    explanation: '',
  };
}

function createInitialForm(skill = 'listening') {
  return {
    id: null,
    skill,
    level: 'Beginner',
    cefr: 'A1',
    title: '',
    description: '',
    audio_url: '',
    is_published: true,
    // Listening fields
    transcript: '',
    context_hint: '',
    duration_label: '20 sec',
    key_focus: '',
    // Reading fields
    author_note: '',
    story: '',
    questions: [createEmptyQuestion(0), createEmptyQuestion(1), createEmptyQuestion(2)],
    // Speaking fields
    sentence: '',
    phonetic_tip: '',
    focus_area: '',
    sample_context: '',
  };
}

export default function AdminQuestions() {
  const { user } = useAuth();
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);

  const [skillFilter, setSkillFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(() => createInitialForm('listening'));
  const [saving, setSaving] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [formError, setFormError] = useState('');

  const loadExercises = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('exercises')
      .select('*')
      .order('skill', { ascending: true })
      .order('level', { ascending: true })
      .order('created_at', { ascending: false });

    setExercises(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadExercises();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (skillFilter !== 'all' && ex.skill !== skillFilter) return false;
      if (levelFilter !== 'all' && ex.level !== levelFilter) return false;
      if (q && !`${ex.title} ${ex.description} ${ex.cefr}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [exercises, skillFilter, levelFilter, search]);

  const openCreate = (defaultSkill = 'listening') => {
    setForm(createInitialForm(defaultSkill));
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (ex) => {
    const c = ex.content || {};
    setForm({
      id: ex.id,
      skill: ex.skill,
      level: ex.level,
      cefr: ex.cefr || 'A2',
      title: ex.title || '',
      description: ex.description || '',
      audio_url: ex.audio_url || '',
      is_published: Boolean(ex.is_published),
      transcript: c.transcript || '',
      context_hint: c.context_hint || '',
      duration_label: c.duration_label || '20 sec',
      key_focus: c.key_focus || '',
      author_note: c.author_note || '',
      story: c.story || '',
      questions:
        Array.isArray(c.questions) && c.questions.length > 0
          ? c.questions.map((q, idx) => ({
              key: q.key || `q${idx + 1}`,
              category: q.category || 'Comprehension',
              prompt: q.prompt || '',
              options:
                Array.isArray(q.options) && q.options.length === 4
                  ? [...q.options]
                  : [q.options?.[0] || '', q.options?.[1] || '', q.options?.[2] || '', q.options?.[3] || ''],
              correctIndex: Number(q.correctIndex) || 0,
              explanation: q.explanation || '',
            }))
          : [createEmptyQuestion(0), createEmptyQuestion(1), createEmptyQuestion(2)],
      sentence: c.sentence || '',
      phonetic_tip: c.phonetic_tip || '',
      focus_area: c.focus_area || '',
      sample_context: c.sample_context || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleAudioUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAudio(true);
    setFormError('');

    const { url, error } = await uploadMediaFile(file, 'audio', {
      maxSizeMB: 10,
      allowedTypes: [
        'audio/mpeg',
        'audio/mp3',
        'audio/wav',
        'audio/mp4',
        'audio/x-m4a',
        'audio/ogg',
        'audio/webm',
      ],
    });
    setUploadingAudio(false);

    if (error || !url) {
      setFormError(error || 'Audio upload failed.');
    } else {
      setForm((prev) => ({ ...prev, audio_url: url }));
    }
  };

  const updateReadingQuestion = (qIdx, patch) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.map((q, idx) => (idx === qIdx ? { ...q, ...patch } : q)),
    }));
  };

  const updateReadingOption = (qIdx, optIdx, val) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.map((q, idx) => {
        if (idx !== qIdx) return q;
        const nextOpts = [...q.options];
        nextOpts[optIdx] = val;
        return { ...q, options: nextOpts };
      }),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving || !supabase) return;
    setFormError('');

    if (!form.title.trim()) {
      setFormError('Exercise title is required.');
      return;
    }

    let content = {};
    if (form.skill === 'listening') {
      if (!form.transcript.trim()) {
        setFormError('Listening transcript is required.');
        return;
      }
      content = {
        transcript: form.transcript.trim(),
        context_hint: form.context_hint.trim(),
        duration_label: form.duration_label.trim() || '20 sec',
        key_focus: form.key_focus.trim(),
      };
    } else if (form.skill === 'reading') {
      if (!form.story.trim()) {
        setFormError('Reading story text is required.');
        return;
      }
      if (!form.questions.length) {
        setFormError('Add at least one reading question.');
        return;
      }
      for (let i = 0; i < form.questions.length; i += 1) {
        const q = form.questions[i];
        if (!q.prompt.trim() || q.options.some((o) => !o.trim())) {
          setFormError(`Please complete the prompt and all 4 options for Question ${i + 1}.`);
          return;
        }
      }
      content = {
        author_note: form.author_note.trim(),
        story: form.story.trim(),
        questions: form.questions.map((q, idx) => ({
          key: q.key || `q${idx + 1}`,
          category: q.category || 'Comprehension',
          prompt: q.prompt.trim(),
          options: q.options.map((o) => o.trim()),
          correctIndex: Number(q.correctIndex) || 0,
          explanation: q.explanation.trim(),
        })),
      };
    } else {
      if (!form.sentence.trim()) {
        setFormError('Speaking target sentence is required.');
        return;
      }
      content = {
        sentence: form.sentence.trim(),
        phonetic_tip: form.phonetic_tip.trim(),
        focus_area: form.focus_area.trim(),
        sample_context: form.sample_context.trim(),
      };
    }

    const payload = {
      skill: form.skill,
      level: form.level,
      cefr: form.cefr,
      title: form.title.trim(),
      description: form.description.trim(),
      audio_url: form.skill === 'listening' ? form.audio_url.trim() : '',
      content,
      is_published: form.is_published,
      updated_at: new Date().toISOString(),
    };

    setSaving(true);
    let error = null;

    if (form.id) {
      const res = await supabase.from('exercises').update(payload).eq('id', form.id);
      error = res.error;
    } else {
      const slug = `${form.skill.slice(0, 3)}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const res = await supabase
        .from('exercises')
        .insert({ ...payload, slug, created_by: user?.id || null });
      error = res.error;
    }

    setSaving(false);

    if (error) {
      setFormError(error.message);
      return;
    }

    setModalOpen(false);
    loadExercises();
  };

  const handleTogglePublish = async (ex) => {
    if (!supabase) return;
    await supabase
      .from('exercises')
      .update({ is_published: !ex.is_published, updated_at: new Date().toISOString() })
      .eq('id', ex.id);
    loadExercises();
  };

  const handleDelete = async (ex) => {
    if (!supabase) return;
    if (!window.confirm(`Delete "${ex.title}" permanently?`)) return;
    const { error } = await supabase.from('exercises').delete().eq('id', ex.id);
    if (error) alert(error.message);
    else loadExercises();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Question Bank (Full CRUD)</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, publish, or delete Listening, Reading, and Speaking exercises dynamically.
          </p>
        </div>

        <button type="button" onClick={() => openCreate('listening')} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add New Exercise
        </button>
      </div>

      {/* Filters */}
      <div className="card-surface flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercise titles..."
            className="input-field pl-10"
          />
        </div>

        <select
          value={skillFilter}
          onChange={(e) => setSkillFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700"
        >
          <option value="all">All Skills ({exercises.length})</option>
          <option value="listening">Listening</option>
          <option value="reading">Reading</option>
          <option value="speaking">Speaking</option>
        </select>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700"
        >
          <option value="all">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {/* Question List */}
      <section className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading question bank...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No exercises found. Click &ldquo;Add New Exercise&rdquo; to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Exercise</th>
                  <th className="px-4 py-3.5">Skill</th>
                  <th className="px-4 py-3.5">Level / CEFR</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((ex) => (
                  <tr key={ex.id} className="hover:bg-slate-50/70">
                    <td className="max-w-md px-5 py-3.5">
                      <p className="font-bold text-slate-900">{ex.title}</p>
                      <p className="line-clamp-1 text-xs text-slate-500">{ex.description}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold capitalize text-blue-700">
                        {ex.skill}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                      {ex.level} · {ex.cefr}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(ex)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          ex.is_published
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {ex.is_published ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> Published
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> Draft
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(ex)}
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(ex)}
                          className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          title="Delete Exercise"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
          <form
            onSubmit={handleSave}
            className="card-surface flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                {form.id ? 'Edit Exercise' : 'Create New Exercise'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
                  {formError}
                </div>
              )}

              {/* Common Metadata */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Skill</label>
                  <select
                    value={form.skill}
                    disabled={Boolean(form.id)}
                    onChange={(e) => setForm((prev) => ({ ...prev, skill: e.target.value }))}
                    className="input-field disabled:bg-slate-100"
                  >
                    <option value="listening">Listening</option>
                    <option value="reading">Reading</option>
                    <option value="speaking">Speaking</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Level</label>
                  <select
                    value={form.level}
                    onChange={(e) => setForm((prev) => ({ ...prev, level: e.target.value }))}
                    className="input-field"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">CEFR</label>
                  <select
                    value={form.cefr}
                    onChange={(e) => setForm((prev) => ({ ...prev, cefr: e.target.value }))}
                    className="input-field"
                  >
                    {['A1', 'A2', 'B1', 'B2', 'C1'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Exercise title"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Short Description
                  </label>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="What learners will practice"
                    className="input-field"
                  />
                </div>
              </div>

              {/* LISTENING SPECIFIC FIELDS */}
              {form.skill === 'listening' && (
                <div className="space-y-4 rounded-2xl border border-blue-100 bg-blue-50/40 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    Listening Content
                  </p>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Spoken Transcript (Used for TTS & Answer Key) *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={form.transcript}
                      onChange={(e) => setForm((prev) => ({ ...prev, transcript: e.target.value }))}
                      placeholder="Type the exact English sentence(s) to be spoken..."
                      className="input-field"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      value={form.context_hint}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, context_hint: e.target.value }))
                      }
                      placeholder="Context (e.g., Airport)"
                      className="input-field"
                    />
                    <input
                      type="text"
                      value={form.duration_label}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, duration_label: e.target.value }))
                      }
                      placeholder="Duration (e.g., 20 sec)"
                      className="input-field"
                    />
                    <input
                      type="text"
                      value={form.key_focus}
                      onChange={(e) => setForm((prev) => ({ ...prev, key_focus: e.target.value }))}
                      placeholder="Language focus"
                      className="input-field"
                    />
                  </div>

                  {/* Optional MP3 Audio Upload */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Optional Custom MP3 Audio (Leave blank to use Smart Natural Voice TTS)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="url"
                        value={form.audio_url}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, audio_url: e.target.value }))
                        }
                        placeholder="https://... (optional MP3 URL)"
                        className="input-field flex-1"
                      />
                      <label className="btn-secondary cursor-pointer text-xs">
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingAudio ? 'Uploading...' : 'Upload MP3'}
                        <input
                          type="file"
                          accept="audio/*"
                          onChange={handleAudioUpload}
                          disabled={uploadingAudio}
                          className="hidden"
                        />
                      </label>
                    </div>
                    {form.audio_url && (
                      <div className="mt-3 flex items-center gap-3">
                        <audio controls src={form.audio_url} className="h-8 flex-1" />
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, audio_url: '' }))}
                          className="text-xs font-bold text-rose-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* READING SPECIFIC FIELDS */}
              {form.skill === 'reading' && (
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Reading Story & Questions
                  </p>
                  <input
                    type="text"
                    value={form.author_note}
                    onChange={(e) => setForm((prev) => ({ ...prev, author_note: e.target.value }))}
                    placeholder="Genre / note (e.g., Short Fable · ~130 words)"
                    className="input-field"
                  />
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Story Passage *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={form.story}
                      onChange={(e) => setForm((prev) => ({ ...prev, story: e.target.value }))}
                      placeholder="Write the full English reading passage here..."
                      className="input-field"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">
                        Questions ({form.questions.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            questions: [
                              ...prev.questions,
                              createEmptyQuestion(prev.questions.length),
                            ],
                          }))
                        }
                        className="btn-secondary px-3 py-1 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Question
                      </button>
                    </div>

                    {form.questions.map((q, qIdx) => (
                      <div
                        key={q.key + qIdx}
                        className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-blue-700">
                              Q{qIdx + 1}
                            </span>
                            <select
                              value={q.category}
                              onChange={(e) =>
                                updateReadingQuestion(qIdx, { category: e.target.value })
                              }
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold"
                            >
                              <option value="Character">Character</option>
                              <option value="Moral">Moral (Amanat)</option>
                              <option value="Comprehension">Comprehension</option>
                              <option value="Vocabulary">Vocabulary</option>
                            </select>
                          </div>

                          {form.questions.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  questions: prev.questions.filter((_, idx) => idx !== qIdx),
                                }))
                              }
                              className="text-xs font-bold text-rose-600 hover:underline"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <input
                          type="text"
                          value={q.prompt}
                          onChange={(e) => updateReadingQuestion(qIdx, { prompt: e.target.value })}
                          placeholder="Question prompt *"
                          className="input-field"
                        />

                        <div className="grid gap-2 sm:grid-cols-2">
                          {q.options.map((opt, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`correct-${qIdx}`}
                                checked={Number(q.correctIndex) === optIdx}
                                onChange={() =>
                                  updateReadingQuestion(qIdx, { correctIndex: optIdx })
                                }
                                title="Mark as correct option"
                              />
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => updateReadingOption(qIdx, optIdx, e.target.value)}
                                placeholder={`Option ${String.fromCharCode(65 + optIdx)} *`}
                                className="input-field py-1.5 text-xs"
                              />
                            </div>
                          ))}
                        </div>

                        <input
                          type="text"
                          value={q.explanation}
                          onChange={(e) =>
                            updateReadingQuestion(qIdx, { explanation: e.target.value })
                          }
                          placeholder="Pedagogical explanation (shown after submit)"
                          className="input-field py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SPEAKING SPECIFIC FIELDS */}
              {form.skill === 'speaking' && (
                <div className="space-y-4 rounded-2xl border border-blue-100 bg-blue-50/40 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    Speaking Drill Content
                  </p>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Target Sentence to Read Aloud *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={form.sentence}
                      onChange={(e) => setForm((prev) => ({ ...prev, sentence: e.target.value }))}
                      placeholder="Write the English sentence students will read and record..."
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Pronunciation / Phonetic Tip
                    </label>
                    <input
                      type="text"
                      value={form.phonetic_tip}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, phonetic_tip: e.target.value }))
                      }
                      placeholder="e.g., Stress the second syllable in pre-SENT."
                      className="input-field"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={form.focus_area}
                      onChange={(e) => setForm((prev) => ({ ...prev, focus_area: e.target.value }))}
                      placeholder="Focus area (e.g., Intonation)"
                      className="input-field"
                    />
                    <input
                      type="text"
                      value={form.sample_context}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, sample_context: e.target.value }))
                      }
                      placeholder="Context (e.g., Seminar opening)"
                      className="input-field"
                    />
                  </div>
                </div>
              )}

              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, is_published: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Publish immediately (visible to students)
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving || uploadingAudio} className="btn-primary">
                {saving ? 'Saving...' : form.id ? 'Update Exercise' : 'Create Exercise'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}