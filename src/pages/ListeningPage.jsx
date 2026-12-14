import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Headphones,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import CbmResultCard from '../components/CbmResultCard';
import CbmSelector from '../components/CbmSelector';
import { useAuth } from '../context/AuthContext';
import { scoreCbmItem, summarizeCbmAttempt } from '../lib/cbm';
import { getRankedEnglishVoices, isTtsSupported, speakText, stopSpeaking } from '../lib/speech';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { compareTexts } from '../lib/textMatch';

const LEVELS = [
  { key: 'Beginner', label: 'Beginner', cefr: 'CEFR A1–A2', desc: 'Short, clear daily sentences' },
  { key: 'Intermediate', label: 'Intermediate', cefr: 'CEFR B1–B2', desc: 'Natural everyday & academic speech' },
  { key: 'Advanced', label: 'Advanced', cefr: 'CEFR C1', desc: 'Nuanced arguments & complex clauses' },
];

const FALLBACK_LISTENING = [
  {
    id: null,
    skill: 'listening',
    level: 'Beginner',
    cefr: 'A1',
    title: 'A Morning Walk in the Park (Sample)',
    description: 'Connect Supabase and run supabase_seed.sql to unlock all 18 listening exercises.',
    audio_url: '',
    content: {
      transcript: 'The weather is sunny today. I want to walk in the park and enjoy the fresh air.',
      context_hint: 'Daily routine & weather',
      duration_label: '15 sec',
      key_focus: 'Basic present tense',
    },
  },
];

export default function ListeningPage() {
  const { saveTestResult, fetchMyProgress } = useAuth();

  const [exercises, setExercises] = useState([]);
  const [completedMap, setCompletedMap] = useState({});
  const [selectedLevel, setSelectedLevel] = useState('Beginner');
  const [activeExercise, setActiveExercise] = useState(null);
  const [loading, setLoading] = useState(true);

  // Audio / Voice controls
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [playbackRate, setPlaybackRate] = useState(0.92);
  const [isPlaying, setIsPlaying] = useState(false);
  const [replayCount, setReplayCount] = useState(0);
  const [audioError, setAudioError] = useState('');
  const audioRef = useRef(null);

  // Learner answer & CBM state
  const [answerText, setAnswerText] = useState('');
  const [confidence, setConfidence] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  // Load voices reliably (handles Chrome/Edge async voice loading)
  useEffect(() => {
    if (!isTtsSupported()) return undefined;

    const refreshVoices = () => {
      const ranked = getRankedEnglishVoices();
      setVoices(ranked);
      setSelectedVoiceURI((prev) => {
        if (prev && ranked.some((v) => v.voiceURI === prev)) return prev;
        return ranked[0]?.voiceURI || '';
      });
    };

    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refreshVoices);
      stopSpeaking();
    };
  }, []);

  // Load exercises & completion badges
  const loadExercisesAndProgress = async () => {
    setLoading(true);
    const { attempts } = await fetchMyProgress();
    const map = {};
    for (const a of attempts || []) {
      if (a.skill === 'listening' && a.exercise_title) {
        const key = a.exercise_id || a.exercise_title;
        if (!map[key] || a.accuracy_pct > map[key].accuracy_pct) {
          map[key] = a;
        }
      }
    }
    setCompletedMap(map);

    if (!isSupabaseConfigured || !supabase) {
      setExercises(FALLBACK_LISTENING);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .eq('skill', 'listening')
      .eq('is_published', true)
      .order('created_at', { ascending: true });

    if (error || !data || data.length === 0) {
      setExercises(FALLBACK_LISTENING);
    } else {
      setExercises(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadExercisesAndProgress();
  }, []);

  // Stop any playing audio when unmounting or switching exercise
  const stopAudio = () => {
    stopSpeaking();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const filteredExercises = useMemo(
    () => exercises.filter((ex) => ex.level === selectedLevel),
    [exercises, selectedLevel]
  );

  const openExercise = (exercise) => {
    stopAudio();
    setActiveExercise(exercise);
    setAnswerText('');
    setConfidence(null);
    setReplayCount(0);
    setAudioError('');
    setResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlay = () => {
    if (!activeExercise) return;
    setAudioError('');
    setReplayCount((c) => c + 1);

    if (activeExercise.audio_url) {
      if (audioRef.current) {
        audioRef.current.playbackRate = playbackRate;
        audioRef.current.currentTime = 0;
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setAudioError('Unable to play the uploaded audio file.'));
      }
      return;
    }

    const transcript = activeExercise.content?.transcript || '';
    speakText({
      text: transcript,
      voiceURI: selectedVoiceURI,
      rate: playbackRate,
      onStart: () => setIsPlaying(true),
      onEnd: () => setIsPlaying(false),
      onError: (err) => {
        setIsPlaying(false);
        setAudioError(String(err));
      },
    });
  };

  const wordCount = answerText.trim() ? answerText.trim().split(/\s+/).length : 0;

  const handleSubmit = async () => {
    if (!activeExercise || submitting) return;
    if (!answerText.trim() || !confidence) return;

    stopAudio();
    setSubmitting(true);

    const transcript = activeExercise.content?.transcript || '';
    const diff = compareTexts(transcript, answerText);
    const isCorrect = diff.accuracyPct >= 80; // Standardized mastery threshold for dictation CBM
    const cbmEval = scoreCbmItem({ isCorrect, confidenceLevel: confidence });

    const itemRecord = {
      item_key: 'dictation',
      item_label: `${activeExercise.title} (Dictation)`,
      user_answer: answerText.trim(),
      expected_answer: transcript,
      is_correct: isCorrect,
      accuracy_pct: diff.accuracyPct,
      confidence_level: confidence,
      cbm_points: cbmEval.points,
      quadrant: cbmEval.quadrant,
    };

    const summary = summarizeCbmAttempt([itemRecord]);

    const { savedToCloud } = await saveTestResult({
      exercise: activeExercise,
      summary,
      items: [itemRecord],
      assessmentMode: 'auto',
      replayCount,
    });

    setResult({
      diff,
      isCorrect,
      itemRecord,
      summary,
      savedToCloud,
    });

    setCompletedMap((prev) => ({
      ...prev,
      [activeExercise.id || activeExercise.title]: {
        accuracy_pct: diff.accuracyPct,
        cbm_score: summary.cbmScore,
      },
    }));

    setSubmitting(false);
  };

  // ==================== EXERCISE WORKSPACE VIEW ====================
  if (activeExercise) {
    const content = activeExercise.content || {};
    const currentIndex = filteredExercises.findIndex((x) => x.id === activeExercise.id);
    const nextExercise =
      currentIndex >= 0 && currentIndex < filteredExercises.length - 1
        ? filteredExercises[currentIndex + 1]
        : null;

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setActiveExercise(null);
            }}
            className="btn-outline"
          >
            <ArrowLeft className="h-4 w-4" />
            All Listening Exercises
          </button>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
              {activeExercise.level} · {activeExercise.cefr}
            </span>
            {content.duration_label && (
              <span className="rounded-full bg-slate-200/70 px-3 py-1 text-xs font-semibold text-slate-600">
                {content.duration_label}
              </span>
            )}
          </div>
        </div>

        {/* Audio Player Card */}
        <section className="card-surface overflow-hidden">
          <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-slate-800 p-6 text-white sm:p-8">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
              Listening Practice · {content.context_hint || 'Listen & Type'}
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold">{activeExercise.title}</h1>
            <p className="mt-1 text-sm text-blue-100">{activeExercise.description}</p>

            {/* Hidden HTML5 audio element if Admin uploaded an MP3 */}
            {activeExercise.audio_url && (
              <audio
                ref={audioRef}
                src={activeExercise.audio_url}
                onEnded={() => setIsPlaying(false)}
                className="hidden"
              />
            )}

            {/* Controls Bar */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={isPlaying ? stopAudio : handlePlay}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-blue-700 shadow-sm transition hover:bg-blue-50"
              >
                {isPlaying ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    Stop Audio
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    {replayCount > 0 ? 'Replay Audio' : 'Play Audio'}
                  </>
                )}
              </button>

              {/* Speed Selector */}
              <div className="flex items-center rounded-xl bg-white/15 p-1 text-xs font-semibold">
                {[
                  { rate: 0.75, label: '0.75x Slow' },
                  { rate: 0.92, label: '0.92x Natural' },
                  { rate: 1.05, label: '1.05x Fast' },
                ].map((opt) => (
                  <button
                    key={opt.rate}
                    type="button"
                    onClick={() => setPlaybackRate(opt.rate)}
                    className={`rounded-lg px-2.5 py-1.5 transition ${
                      playbackRate === opt.rate
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-blue-100 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <span className="ml-auto text-xs font-semibold text-blue-200">
                Played {replayCount} {replayCount === 1 ? 'time' : 'times'}
              </span>
            </div>

            {/* Smart Natural Voice Selector (when using TTS) */}
            {!activeExercise.audio_url && voices.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/15 pt-4">
                <label
                  htmlFor="voice-select"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-100"
                >
                  <Volume2 className="h-4 w-4" />
                  Voice:
                </label>
                <select
                  id="voice-select"
                  value={selectedVoiceURI}
                  onChange={(e) => setSelectedVoiceURI(e.target.value)}
                  className="max-w-xs rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-white/40"
                >
                  {voices.slice(0, 12).map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI} className="text-slate-900">
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-blue-200">
                  Best natural neural voices auto-selected on Edge & Chrome.
                </span>
              </div>
            )}

            {audioError && (
              <p className="mt-3 rounded-lg bg-rose-500/20 px-3 py-2 text-xs text-rose-100">
                {audioError}
              </p>
            )}
          </div>

          {/* Transcription & CBM Input Area */}
          <div className="p-6 sm:p-8">
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="listening-input" className="text-sm font-bold text-slate-800">
                Type what you hear in English
              </label>
              <span className="text-xs font-medium text-slate-500">
                {wordCount} {wordCount === 1 ? 'word' : 'words'} · Transcript hidden until submit
              </span>
            </div>

            <textarea
              id="listening-input"
              rows={4}
              disabled={Boolean(result)}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder="Listen carefully and type the full sentence here..."
              className="input-field min-h-[120px] resize-y text-base leading-relaxed disabled:bg-slate-50"
            />

            <p className="mt-2 text-xs text-slate-500">
              Mastery threshold: <strong>≥ 80% word accuracy</strong> counts as Correct for CBM.
              Capitalization, punctuation, and standard contractions (e.g., <em>don&apos;t</em> /{' '}
              <em>do not</em>) are handled fairly.
            </p>

            <CbmSelector
              value={confidence}
              onChange={setConfidence}
              disabled={Boolean(result)}
              showGuide
              title="Before checking: How confident are you in your transcription?"
            />

            {!result && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  {!answerText.trim()
                    ? 'Step 1: Type what you heard.'
                    : !confidence
                      ? 'Step 2: Select your confidence level (C1, C2, or C3).'
                      : 'Ready to evaluate your listening & CBM score!'}
                </p>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!answerText.trim() || !confidence || submitting}
                  className="btn-primary px-6 py-3"
                >
                  {submitting ? 'Evaluating...' : 'Submit & Check Answer'}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Evaluation Result Area */}
        {result && (
          <div className="space-y-6">
            <CbmResultCard
              summary={result.summary}
              savedToCloud={result.savedToCloud}
              title={`Listening Result · ${activeExercise.title}`}
            />

            <section className="card-surface p-6 sm:p-7">
              <h3 className="text-base font-bold text-slate-900">Word-by-Word Comparison</h3>
              <p className="mt-1 text-xs text-slate-500">
                <span className="font-semibold text-emerald-700">Green</span> = accurate ·{' '}
                <span className="font-semibold text-rose-700">Red</span> = wrong or extra word ·{' '}
                <span className="font-semibold text-amber-700">Yellow</span> = missed word
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5 leading-relaxed">
                {result.diff.ops.map((op, idx) => {
                  const style =
                    op.type === 'ok'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : op.type === 'missing'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200 line-through';

                  return (
                    <span
                      key={`${op.word}-${idx}`}
                      title={
                        op.type === 'wrong'
                          ? `Expected "${op.word}", you typed "${op.typed}"`
                          : op.type === 'missing'
                            ? 'Missed word'
                            : op.type === 'extra'
                              ? 'Extra word'
                              : 'Correct'
                      }
                      className={`rounded-lg border px-2.5 py-1 text-sm font-medium ${style}`}
                    >
                      {op.type === 'extra' ? `(${op.word})` : op.word}
                    </span>
                  );
                })}
              </div>

              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Official Transcript
                </p>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-800">
                  {content.transcript}
                </p>
                {content.key_focus && (
                  <p className="mt-2 text-xs text-blue-700">
                    <strong>Language Focus:</strong> {content.key_focus}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openExercise(activeExercise)}
                  className="btn-outline"
                >
                  <RotateCcw className="h-4 w-4" />
                  Try Again
                </button>
                {nextExercise && (
                  <button
                    type="button"
                    onClick={() => openExercise(nextExercise)}
                    className="btn-primary"
                  >
                    Next Exercise: {nextExercise.title}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveExercise(null)}
                  className="btn-secondary"
                >
                  Back to Exercise List
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    );
  }

  // ==================== EXERCISE LIST VIEW ====================
  return (
    <div className="space-y-6">
      <section className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Headphones className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Activity 1 · Listen & Type
              </p>
              <h1 className="text-2xl font-extrabold text-slate-900">Listening Practice</h1>
              <p className="mt-0.5 text-sm text-slate-600">
                Choose your level, listen carefully, transcribe, and calibrate your confidence.
              </p>
            </div>
          </div>
        </div>

        {/* Level Tabs */}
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
                <p className="mt-2 text-[11px] font-bold text-blue-600">{count} exercises</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Exercise Grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="card-surface h-32 animate-pulse p-5" />
          ))}
        </div>
      ) : filteredExercises.length === 0 ? (
        <div className="card-surface p-10 text-center text-sm text-slate-500">
          No published listening exercises for {selectedLevel} yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredExercises.map((ex) => {
            const done = completedMap[ex.id || ex.title];
            return (
              <div
                key={ex.id || ex.title}
                className="card-surface flex items-center justify-between gap-4 p-5 transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                      {ex.cefr}
                    </span>
                    {ex.content?.duration_label && (
                      <span className="text-xs text-slate-400">{ex.content.duration_label}</span>
                    )}
                    {done && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Best {done.accuracy_pct}%
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 truncate text-base font-bold text-slate-900">{ex.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {ex.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openExercise(ex)}
                  className="btn-primary shrink-0"
                >
                  {done ? 'Retry' : 'Start'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}