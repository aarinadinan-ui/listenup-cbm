import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import CbmResultCard from '../components/CbmResultCard';
import CbmSelector from '../components/CbmSelector';
import { useAuth } from '../context/AuthContext';
import { QUADRANT_META, scoreCbmItem, summarizeCbmAttempt } from '../lib/cbm';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const LEVELS = [
  { key: 'Beginner', label: 'Beginner', cefr: 'CEFR A1–A2', desc: 'Short fables & everyday stories' },
  { key: 'Intermediate', label: 'Intermediate', cefr: 'CEFR B1–B2', desc: 'Campus & reflective narratives' },
  { key: 'Advanced', label: 'Advanced', cefr: 'CEFR C1', desc: 'Nuanced academic & literary texts' },
];

const FALLBACK_READING = [
  {
    id: null,
    skill: 'reading',
    level: 'Beginner',
    cefr: 'A1',
    title: 'The Lost Library Card (Sample)',
    description: 'Connect Supabase and run supabase_seed.sql to unlock all 12 stories (36 CBM items).',
    content: {
      author_note: 'Sample Campus Story',
      story:
        'Maya found Daniel’s lost blue library card in the rain. Even though Leo suggested leaving it on the bench, Maya remembered how sad she felt when she lost her own card, so she returned it to Mrs. Sari, the librarian. The next day, Daniel thanked Maya and they became good friends.',
      questions: [
        {
          key: 'q1',
          category: 'Character',
          prompt: 'Who returned the lost library card despite the rain?',
          options: ['Maya', 'Leo', 'Mrs. Sari', 'Daniel'],
          correctIndex: 0,
          explanation: 'Maya chose to walk back inside and return the card to Mrs. Sari.',
        },
        {
          key: 'q2',
          category: 'Moral',
          prompt: 'What is the main moral of this story?',
          options: [
            'Never go to the library in the rain.',
            'Small acts of honesty and kindness build friendships.',
            'Always leave lost items on benches.',
            'Library cards should always be blue.',
          ],
          correctIndex: 1,
          explanation: 'Maya’s honest kindness helped Daniel and led to a warm friendship.',
        },
      ],
    },
  },
];

export default function ReadingPage() {
  const { saveTestResult, fetchMyProgress } = useAuth();

  const [exercises, setExercises] = useState([]);
  const [completedMap, setCompletedMap] = useState({});
  const [selectedLevel, setSelectedLevel] = useState('Beginner');
  const [activeStory, setActiveStory] = useState(null);
  const [loading, setLoading] = useState(true);

  // Per-question learner selections: { [qKey]: { optionIndex: number, confidence: 1|2|3 } }
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const { attempts } = await fetchMyProgress();
      const map = {};
      for (const a of attempts || []) {
        if (a.skill === 'reading' && a.exercise_title) {
          const key = a.exercise_id || a.exercise_title;
          if (!map[key] || a.accuracy_pct > map[key].accuracy_pct) {
            map[key] = a;
          }
        }
      }
      if (active) setCompletedMap(map);

      if (!isSupabaseConfigured || !supabase) {
        if (active) {
          setExercises(FALLBACK_READING);
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from('exercises')
        .select('*')
        .eq('skill', 'reading')
        .eq('is_published', true)
        .order('created_at', { ascending: true });

      if (!active) return;

      if (error || !data || data.length === 0) {
        setExercises(FALLBACK_READING);
      } else {
        setExercises(data);
      }
      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [fetchMyProgress]);

  const filteredStories = useMemo(
    () => exercises.filter((ex) => ex.level === selectedLevel),
    [exercises, selectedLevel]
  );

  const openStory = (story) => {
    setActiveStory(story);
    setAnswers({});
    setResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setOption = (qKey, optionIndex) => {
    if (result) return;
    setAnswers((prev) => ({
      ...prev,
      [qKey]: { ...(prev[qKey] || {}), optionIndex },
    }));
  };

  const setQuestionConfidence = (qKey, confidence) => {
    if (result) return;
    setAnswers((prev) => ({
      ...prev,
      [qKey]: { ...(prev[qKey] || {}), confidence },
    }));
  };

  // ==================== STORY WORKSPACE VIEW ====================
  if (activeStory) {
    const questions = activeStory.content?.questions || [];
    const answeredCount = questions.filter((q) => {
      const entry = answers[q.key];
      return entry && entry.optionIndex !== undefined && entry.confidence;
    }).length;
    const allComplete = questions.length > 0 && answeredCount === questions.length;

    const currentIndex = filteredStories.findIndex((x) => x.id === activeStory.id);
    const nextStory =
      currentIndex >= 0 && currentIndex < filteredStories.length - 1
        ? filteredStories[currentIndex + 1]
        : null;

    const handleSubmit = async () => {
      if (!allComplete || submitting) return;
      setSubmitting(true);

      const evaluatedItems = questions.map((q) => {
        const entry = answers[q.key];
        const isCorrect = Number(entry.optionIndex) === Number(q.correctIndex);
        const cbm = scoreCbmItem({ isCorrect, confidenceLevel: entry.confidence });

        return {
          item_key: q.key,
          item_label: `${q.category || 'Question'}: ${q.prompt}`,
          user_answer: q.options?.[entry.optionIndex] || '',
          expected_answer: q.options?.[q.correctIndex] || '',
          is_correct: isCorrect,
          accuracy_pct: isCorrect ? 100 : 0,
          confidence_level: entry.confidence,
          cbm_points: cbm.points,
          quadrant: cbm.quadrant,
          explanation: q.explanation || '',
          category: q.category || 'Comprehension',
        };
      });

      const summary = summarizeCbmAttempt(evaluatedItems);

      const { savedToCloud } = await saveTestResult({
        exercise: activeStory,
        summary,
        items: evaluatedItems,
        assessmentMode: 'auto',
      });

      setResult({
        evaluatedItems,
        summary,
        savedToCloud,
      });

      setCompletedMap((prev) => ({
        ...prev,
        [activeStory.id || activeStory.title]: {
          accuracy_pct: summary.accuracyPct,
          cbm_score: summary.cbmScore,
        },
      }));

      setSubmitting(false);
    };

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={() => setActiveStory(null)} className="btn-outline">
            <ArrowLeft className="h-4 w-4" />
            All Reading Stories
          </button>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-200/80 px-3 py-1 text-xs font-bold text-slate-700">
              {activeStory.level} · {activeStory.cefr}
            </span>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              {questions.length} CBM Questions
            </span>
          </div>
        </div>

        {/* Calm, Spacious Story Card */}
        <article className="card-surface p-6 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
            {activeStory.content?.author_note || 'Reading Passage'}
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {activeStory.title}
          </h1>
          <div className="mt-6 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-6 sm:p-7">
            <p className="whitespace-pre-line text-base leading-8 text-slate-800 sm:text-[17px]">
              {activeStory.content?.story}
            </p>
          </div>
        </article>

        {/* Questions List */}
        <div className="space-y-5">
          {questions.map((q, qIdx) => {
            const entry = answers[q.key] || {};
            const evalItem = result?.evaluatedItems?.find((it) => it.item_key === q.key);
            const qMeta = evalItem ? QUADRANT_META[evalItem.quadrant] : null;

            return (
              <section key={q.key} className="card-surface p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                    Question {qIdx + 1} · {q.category || 'Comprehension'}
                  </span>

                  {evalItem && qMeta && (
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${qMeta.badgeClass}`}
                    >
                      {qMeta.label} ({evalItem.cbm_points > 0 ? `+${evalItem.cbm_points}` : evalItem.cbm_points} pts)
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-base font-bold text-slate-900 sm:text-lg">{q.prompt}</h2>

                <div className="mt-4 space-y-2.5">
                  {(q.options || []).map((optText, optIdx) => {
                    const isSelected = entry.optionIndex === optIdx;
                    const isCorrectOpt = Number(q.correctIndex) === optIdx;

                    let optionStyle =
                      'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40';

                    if (!result && isSelected) {
                      optionStyle =
                        'border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-500/20';
                    } else if (result) {
                      if (isCorrectOpt) {
                        optionStyle =
                          'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                      } else if (isSelected && !isCorrectOpt) {
                        optionStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                      } else {
                        optionStyle = 'border-slate-200 bg-slate-50/60 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={Boolean(result)}
                        onClick={() => setOption(q.key, optIdx)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${optionStyle}`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-current/20 text-xs font-bold">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span>{optText}</span>
                        </div>

                        {result && isCorrectOpt && (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                        )}
                        {result && isSelected && !isCorrectOpt && (
                          <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Per-question CBM Confidence Rating */}
                <CbmSelector
                  compact
                  value={entry.confidence}
                  onChange={(lvl) => setQuestionConfidence(q.key, lvl)}
                  disabled={Boolean(result)}
                  showGuide={qIdx === 0}
                  title={`Confidence for Question ${qIdx + 1}`}
                />

                {/* Pedagogical Explanation after submission */}
                {evalItem?.explanation && (
                  <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-3.5 text-xs leading-relaxed text-slate-700">
                    <strong className="text-blue-900">Explanation:</strong> {evalItem.explanation}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Submit Bar */}
        {!result && (
          <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
            <p className="text-sm font-medium text-slate-600">
              Completed{' '}
              <strong className="text-blue-600">
                {answeredCount} / {questions.length}
              </strong>{' '}
              questions (answer + CBM confidence required for each).
            </p>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!allComplete || submitting}
              className="btn-primary px-6 py-3"
            >
              {submitting ? 'Calculating CBM...' : 'Submit Reading Assessment'}
            </button>
          </div>
        )}

        {/* Result Card */}
        {result && (
          <div className="space-y-5">
            <CbmResultCard
              summary={result.summary}
              savedToCloud={result.savedToCloud}
              title={`Reading Result · ${activeStory.title}`}
            />

            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => openStory(activeStory)} className="btn-outline">
                <RotateCcw className="h-4 w-4" />
                Retake Story
              </button>
              {nextStory && (
                <button type="button" onClick={() => openStory(nextStory)} className="btn-primary">
                  Next Story: {nextStory.title}
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="btn-secondary"
              >
                All Stories
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== STORY LIST VIEW ====================
  return (
    <div className="space-y-6">
      <section className="card-surface p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
            <BookOpen className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Activity 2 · Read & Understand
            </p>
            <h1 className="text-2xl font-extrabold text-slate-900">Reading Comprehension</h1>
            <p className="mt-0.5 text-sm text-slate-600">
              Identify key characters, uncover moral lessons (amanat), and check your comprehension.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {LEVELS.map((lvl) => {
            const count = exercises.filter((e) => e.level === lvl.key).length;
            const active = selectedLevel === lvl.key;
            return (
              <button
                key={lvl.key}
                type="button"
                onClick={() => setSelectedLevel(lvl.key)}
                className={`rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                    : 'border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-900">{lvl.label}</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-blue-700 shadow-sm">
                    {lvl.cefr}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">{lvl.desc}</p>
                <p className="mt-2 text-[11px] font-bold text-blue-600">{count} stories</p>
              </button>
            );
          })}
        </div>
      </section>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="card-surface h-36 animate-pulse p-5" />
          ))}
        </div>
      ) : filteredStories.length === 0 ? (
        <div className="card-surface p-10 text-center text-sm text-slate-500">
          No published reading stories for {selectedLevel} yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredStories.map((story) => {
            const done = completedMap[story.id || story.title];
            const qCount = story.content?.questions?.length || 0;
            return (
              <div
                key={story.id || story.title}
                className="card-surface flex items-center justify-between gap-4 p-5 transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                      {story.cefr}
                    </span>
                    <span className="text-xs text-slate-400">{qCount} questions</span>
                    {done && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Best {done.accuracy_pct}%
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 truncate text-base font-bold text-slate-900">{story.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {story.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openStory(story)}
                  className="btn-primary shrink-0"
                >
                  {done ? 'Retake' : 'Read'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}