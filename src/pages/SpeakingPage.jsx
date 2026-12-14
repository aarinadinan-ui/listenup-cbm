import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Mic,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import CbmResultCard from '../components/CbmResultCard';
import CbmSelector from '../components/CbmSelector';
import { useAuth } from '../context/AuthContext';
import { scoreCbmItem, summarizeCbmAttempt } from '../lib/cbm';
import {
  createSpeechRecognition,
  getSupportedAudioMimeType,
  isSpeechRecognitionSupported,
  isTtsSupported,
  speakText,
  stopSpeaking,
} from '../lib/speech';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { compareTexts } from '../lib/textMatch';

const LEVELS = [
  { key: 'Beginner', label: 'Beginner', cefr: 'CEFR A1–A2', desc: 'Clear everyday sentences' },
  { key: 'Intermediate', label: 'Intermediate', cefr: 'CEFR B1–B2', desc: 'Rhythm, stress & clusters' },
  { key: 'Advanced', label: 'Advanced', cefr: 'CEFR C1', desc: 'Academic precision & cadence' },
];

const FALLBACK_SPEAKING = [
  {
    id: null,
    skill: 'speaking',
    level: 'Beginner',
    cefr: 'A1',
    title: 'Friendly Self-Introduction (Sample)',
    description: 'Connect Supabase and run supabase_seed.sql to unlock all 18 speaking drills.',
    content: {
      sentence:
        'Hello everyone, my name is Sarah and I am excited to practice speaking English today.',
      phonetic_tip: 'Stress EX-ci-ted and pronounce final consonant endings clearly.',
      focus_area: 'Basic intonation & clarity',
      sample_context: 'Classroom introduction',
    },
  },
];

export default function SpeakingPage() {
  const { saveTestResult, fetchMyProgress } = useAuth();

  const [exercises, setExercises] = useState([]);
  const [completedMap, setCompletedMap] = useState({});
  const [selectedLevel, setSelectedLevel] = useState('Beginner');
  const [activeDrill, setActiveDrill] = useState(null);
  const [loading, setLoading] = useState(true);

  // Recording & SpeechRecognition state
  const [isRecording, setIsRecording] = useState(false);
  const [isModelPlaying, setIsModelPlaying] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState('');
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [selfAssessment, setSelfAssessment] = useState(null); // 'clear' | 'needs_practice' (fallback mode only)
  const [micError, setMicError] = useState('');

  // CBM & Evaluation state
  const [confidence, setConfidence] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const chunksRef = useRef([]);
  const recognitionRef = useRef(null);

  const speechRecAvailable = useMemo(() => isSpeechRecognitionSupported(), []);

  useEffect(() => {
    let active = true;

    async function load() {
      const { attempts } = await fetchMyProgress();
      const map = {};
      for (const a of attempts || []) {
        if (a.skill === 'speaking' && a.exercise_title) {
          const key = a.exercise_id || a.exercise_title;
          if (!map[key] || a.accuracy_pct > map[key].accuracy_pct) {
            map[key] = a;
          }
        }
      }
      if (active) setCompletedMap(map);

      if (!isSupabaseConfigured || !supabase) {
        if (active) {
          setExercises(FALLBACK_SPEAKING);
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from('exercises')
        .select('*')
        .eq('skill', 'speaking')
        .eq('is_published', true)
        .order('created_at', { ascending: true });

      if (!active) return;

      if (error || !data || data.length === 0) {
        setExercises(FALLBACK_SPEAKING);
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

  const cleanupRecording = () => {
    stopSpeaking();
    setIsModelPlaying(false);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped error
      }
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
    mediaRecorderRef.current = null;

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    setIsRecording(false);
  };

  useEffect(() => {
    return () => {
      cleanupRecording();
      if (recordingUrl) URL.revokeObjectURL(recordingUrl);
    };
  }, [recordingUrl]);

  const filteredDrills = useMemo(
    () => exercises.filter((ex) => ex.level === selectedLevel),
    [exercises, selectedLevel]
  );

  const openDrill = (drill) => {
    cleanupRecording();
    if (recordingUrl) {
      URL.revokeObjectURL(recordingUrl);
      setRecordingUrl('');
    }
    setActiveDrill(drill);
    setSpokenTranscript('');
    setSelfAssessment(null);
    setConfidence(null);
    setMicError('');
    setResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayModel = () => {
    if (!activeDrill?.content?.sentence) return;
    if (isModelPlaying) {
      stopSpeaking();
      setIsModelPlaying(false);
      return;
    }
    speakText({
      text: activeDrill.content.sentence,
      rate: 0.9,
      onStart: () => setIsModelPlaying(true),
      onEnd: () => setIsModelPlaying(false),
      onError: () => setIsModelPlaying(false),
    });
  };

  const startRecording = async () => {
    if (isRecording || result) return;
    setMicError('');
    stopSpeaking();
    setIsModelPlaying(false);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Microphone recording is not supported in this browser or non-HTTPS context.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      if (recordingUrl) {
        URL.revokeObjectURL(recordingUrl);
        setRecordingUrl('');
      }
      setSpokenTranscript('');
      setSelfAssessment(null);

      const mimeType = getSupportedAudioMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setRecordingUrl(url);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);

      // Run SpeechRecognition silently in parallel if supported (Chrome/Edge)
      if (speechRecAvailable) {
        const rec = createSpeechRecognition({
          lang: 'en-US',
          onResult: ({ combined }) => {
            setSpokenTranscript(combined);
          },
          onError: (err) => {
            if (err !== 'no-speech' && err !== 'aborted') {
              console.warn('Speech recognition notice:', err);
            }
          },
          onEnd: () => {
            // Speech recognition ends cleanly when stopRecording runs
          },
        });
        if (rec) {
          recognitionRef.current = rec;
          try {
            rec.start();
          } catch {
            // Safe ignore if browser blocks concurrent start
          }
        }
      }
    } catch (err) {
      setMicError(
        err?.name === 'NotAllowedError'
          ? 'Microphone access was denied. Please allow microphone permission in your browser address bar and try again.'
          : 'Could not access your microphone. Please check your device settings.'
      );
      cleanupRecording();
    }
  };

  const stopRecording = () => {
    cleanupRecording();
  };

  const useAutoSpeechMode = speechRecAvailable && Boolean(spokenTranscript.trim());

  const canSubmit = Boolean(
    recordingUrl &&
      !isRecording &&
      confidence &&
      (useAutoSpeechMode || selfAssessment !== null)
  );

  const handleSubmit = async () => {
    if (!activeDrill || !canSubmit || submitting) return;
    setSubmitting(true);

    const targetSentence = activeDrill.content?.sentence || '';
    let accuracyPct = 0;
    let isCorrect = false;
    let diff = null;
    let assessmentMode = 'auto';
    let userAnswerSummary = '';

    if (useAutoSpeechMode) {
      diff = compareTexts(targetSentence, spokenTranscript);
      accuracyPct = diff.accuracyPct;
      isCorrect = accuracyPct >= 75; // Speaking speech-recognition mastery threshold
      userAnswerSummary = spokenTranscript.trim();
      assessmentMode = 'auto';
    } else {
      isCorrect = selfAssessment === 'clear';
      accuracyPct = isCorrect ? 85 : 45;
      userAnswerSummary = isCorrect ? '[Self-Assessed: Clear Delivery]' : '[Self-Assessed: Needs Practice]';
      assessmentMode = 'self_assessed';
    }

    const cbmEval = scoreCbmItem({ isCorrect, confidenceLevel: confidence });

    const itemRecord = {
      item_key: 'speaking',
      item_label: `${activeDrill.title} (Speaking)`,
      user_answer: userAnswerSummary,
      expected_answer: targetSentence,
      is_correct: isCorrect,
      accuracy_pct: accuracyPct,
      confidence_level: confidence,
      cbm_points: cbmEval.points,
      quadrant: cbmEval.quadrant,
    };

    const summary = summarizeCbmAttempt([itemRecord]);

    const { savedToCloud } = await saveTestResult({
      exercise: activeDrill,
      summary,
      items: [itemRecord],
      assessmentMode,
    });

    setResult({
      diff,
      accuracyPct,
      isCorrect,
      assessmentMode,
      spokenTranscript: userAnswerSummary,
      summary,
      savedToCloud,
    });

    setCompletedMap((prev) => ({
      ...prev,
      [activeDrill.id || activeDrill.title]: {
        accuracy_pct: accuracyPct,
        cbm_score: summary.cbmScore,
      },
    }));

    setSubmitting(false);
  };

  // ==================== SPEAKING WORKSPACE VIEW ====================
  if (activeDrill) {
    const content = activeDrill.content || {};
    const currentIndex = filteredDrills.findIndex((x) => x.id === activeDrill.id);
    const nextDrill =
      currentIndex >= 0 && currentIndex < filteredDrills.length - 1
        ? filteredDrills[currentIndex + 1]
        : null;

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              cleanupRecording();
              setActiveDrill(null);
            }}
            className="btn-outline"
          >
            <ArrowLeft className="h-4 w-4" />
            All Speaking Drills
          </button>

          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
            {activeDrill.level} · {activeDrill.cefr}
          </span>
        </div>

        <section className="card-surface p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Read & Speak · {content.sample_context || 'Pronunciation Practice'}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">{activeDrill.title}</h1>

          {/* Target Sentence Display */}
          <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/60 p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Read This Sentence Aloud
            </p>
            <p className="mt-2.5 text-xl font-bold leading-relaxed text-slate-900 sm:text-2xl">
              &ldquo;{content.sentence}&rdquo;
            </p>

            {content.phonetic_tip && (
              <p className="mt-4 rounded-xl bg-white/80 px-4 py-2.5 text-xs leading-relaxed text-slate-700">
                <strong className="text-blue-700">Pronunciation Tip:</strong> {content.phonetic_tip}
              </p>
            )}

            {isTtsSupported() && (
              <button
                type="button"
                onClick={handlePlayModel}
                className="btn-secondary mt-4 text-xs"
              >
                <Volume2 className="h-4 w-4" />
                {isModelPlaying ? 'Stop Model Voice' : 'Listen to Model Pronunciation'}
              </button>
            )}
          </div>

          {/* Voice Recording Controls */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-center">
            {micError && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-left text-xs font-medium text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{micError}</span>
              </div>
            )}

            <div className="flex flex-col items-center">
              <button
                type="button"
                disabled={Boolean(result)}
                onClick={isRecording ? stopRecording : startRecording}
                className={`flex h-20 w-20 items-center justify-center rounded-full shadow-md transition ${
                  isRecording
                    ? 'animate-pulse bg-rose-600 text-white hover:bg-rose-700'
                    : 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50'
                }`}
                aria-label={isRecording ? 'Stop Recording' : 'Start Recording'}
              >
                {isRecording ? <Square className="h-8 w-8 fill-current" /> : <Mic className="h-9 w-9" />}
              </button>

              <p className="mt-3 text-sm font-bold text-slate-800">
                {isRecording
                  ? 'Recording in progress... Speak clearly, then click Stop.'
                  : recordingUrl
                    ? 'Voice recorded! Listen back below or re-record before submitting.'
                    : 'Click the microphone to record your voice.'}
              </p>

              {recordingUrl && !isRecording && (
                <div className="mt-4 w-full max-w-md space-y-3">
                  <audio controls src={recordingUrl} className="w-full" />
                  {!result && (
                    <p className="text-xs text-slate-500">
                      {useAutoSpeechMode
                        ? 'Speech captured automatically! Your accuracy stays hidden until you rate your CBM confidence below.'
                        : 'Automatic speech recognition was not captured in this browser. Listen to your recording above and choose your self-check below.'}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Graceful Self-Check fallback when SpeechRecognition is unavailable or silent */}
            {recordingUrl && !isRecording && !useAutoSpeechMode && !result && (
              <div className="mx-auto mt-5 max-w-md rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-left">
                <p className="text-xs font-bold text-amber-900">
                  Self-Check Mode (Browser Fallback)
                </p>
                <p className="mt-1 text-xs text-amber-800">
                  Compare your recording with the model voice above. How accurate was your delivery?
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelfAssessment('clear')}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      selfAssessment === 'clear'
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    Clear & Accurate
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelfAssessment('needs_practice')}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      selfAssessment === 'needs_practice'
                        ? 'border-rose-600 bg-rose-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-rose-50'
                    }`}
                  >
                    Needs More Practice
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* CBM Confidence Selector — MUST be completed BEFORE seeing accuracy */}
          <CbmSelector
            value={confidence}
            onChange={setConfidence}
            disabled={Boolean(result)}
            showGuide
            title="Before evaluating: How confident are you in your pronunciation?"
          />

          {!result && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                {!recordingUrl
                  ? 'Step 1: Record yourself reading the sentence.'
                  : !confidence
                    ? 'Step 2: Choose your confidence level (C1, C2, or C3).'
                    : 'Ready to evaluate!'}
              </p>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit || submitting}
                className="btn-primary px-6 py-3"
              >
                {submitting ? 'Evaluating...' : 'Evaluate Speaking & CBM'}
              </button>
            </div>
          )}
        </section>

        {/* Evaluation Result */}
        {result && (
          <div className="space-y-6">
            <CbmResultCard
              summary={result.summary}
              savedToCloud={result.savedToCloud}
              assessmentMode={result.assessmentMode}
              title={`Speaking Result · ${activeDrill.title}`}
            />

            <section className="card-surface p-6 sm:p-7">
              <h3 className="text-base font-bold text-slate-900">Pronunciation Review</h3>

              {result.diff ? (
                <>
                  <p className="mt-1 text-xs text-slate-500">
                    Words matched from your speech (≥ 75% counts as Mastered for CBM):
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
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
                          className={`rounded-lg border px-2.5 py-1 text-sm font-medium ${style}`}
                        >
                          {op.type === 'extra' ? `(${op.word})` : op.word}
                        </span>
                      );
                    })}
                  </div>
                  <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
                    <strong>Recognized Speech:</strong> &ldquo;{result.spokenTranscript}&rdquo;
                  </div>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-600">
                  Recorded in Self-Check Mode. Listen back to your audio above alongside the model
                  pronunciation to keep refining your fluency!
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openDrill(activeDrill)}
                  className="btn-outline"
                >
                  <RotateCcw className="h-4 w-4" />
                  Record Again
                </button>
                {nextDrill && (
                  <button
                    type="button"
                    onClick={() => openDrill(nextDrill)}
                    className="btn-primary"
                  >
                    Next Drill: {nextDrill.title}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveDrill(null)}
                  className="btn-secondary"
                >
                  All Speaking Drills
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    );
  }

  // ==================== DRILL LIST VIEW ====================
  return (
    <div className="space-y-6">
      <section className="card-surface p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Mic className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Activity 3 · Read & Speak
            </p>
            <h1 className="text-2xl font-extrabold text-slate-900">Speaking Practice</h1>
            <p className="mt-0.5 text-sm text-slate-600">
              Read short sentences aloud while recording your voice, then evaluate with CBM.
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
                <p className="mt-2 text-[11px] font-bold text-blue-600">{count} drills</p>
              </button>
            );
          })}
        </div>
      </section>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="card-surface h-32 animate-pulse p-5" />
          ))}
        </div>
      ) : filteredDrills.length === 0 ? (
        <div className="card-surface p-10 text-center text-sm text-slate-500">
          No published speaking drills for {selectedLevel} yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredDrills.map((drill) => {
            const done = completedMap[drill.id || drill.title];
            return (
              <div
                key={drill.id || drill.title}
                className="card-surface flex items-center justify-between gap-4 p-5 transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                      {drill.cefr}
                    </span>
                    {drill.content?.focus_area && (
                      <span className="truncate text-xs text-slate-400">
                        {drill.content.focus_area}
                      </span>
                    )}
                    {done && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Best {done.accuracy_pct}%
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 truncate text-base font-bold text-slate-900">
                    {drill.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {drill.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openDrill(drill)}
                  className="btn-primary shrink-0"
                >
                  {done ? 'Practice' : 'Start'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}