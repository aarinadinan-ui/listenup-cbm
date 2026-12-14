import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Compass,
  Headphones,
  Mic,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getCalibrationMeta, QUADRANT_META } from '../lib/cbm';

export default function ProgressPage() {
  const { fetchMyProgress, isGuest } = useAuth();
  const [attempts, setAttempts] = useState([]);
  const [responses, setResponses] = useState([]);
  const [skillFilter, setSkillFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchMyProgress().then(({ attempts: a, responses: r }) => {
      if (!active) return;
      setAttempts(a || []);
      setResponses(r || []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [fetchMyProgress]);

  const overview = useMemo(() => {
    if (!attempts.length) return null;

    const avgAccuracy = Math.round(
      attempts.reduce((s, a) => s + (Number(a.accuracy_pct) || 0), 0) / attempts.length
    );
    const totalCbm = attempts.reduce((s, a) => s + (Number(a.cbm_score) || 0), 0);
    const avgBias = Number(
      (
        attempts.reduce((s, a) => s + (Number(a.calibration_bias) || 0), 0) / attempts.length
      ).toFixed(1)
    );

    const quadrants = {
      mastery: attempts.reduce((s, a) => s + (a.mastery_count || 0), 0),
      underconfident: attempts.reduce((s, a) => s + (a.underconfident_count || 0), 0),
      gap: attempts.reduce((s, a) => s + (a.gap_count || 0), 0),
      misconception: attempts.reduce((s, a) => s + (a.misconception_count || 0), 0),
    };

    let calibrationStatus = 'Well-Calibrated';
    if (avgBias > 12 || (quadrants.misconception >= 2 && avgAccuracy < 75)) {
      calibrationStatus = 'Overconfident';
    } else if (avgBias < -12 && quadrants.misconception === 0) {
      calibrationStatus = 'Underconfident';
    }

    const bySkill = ['listening', 'reading', 'speaking'].map((skill) => {
      const list = attempts.filter((a) => a.skill === skill);
      return {
        skill,
        count: list.length,
        avgAccuracy: list.length
          ? Math.round(list.reduce((s, a) => s + (Number(a.accuracy_pct) || 0), 0) / list.length)
          : null,
        cbmTotal: list.reduce((s, a) => s + (Number(a.cbm_score) || 0), 0),
      };
    });

    return { avgAccuracy, totalCbm, avgBias, calibrationStatus, quadrants, bySkill };
  }, [attempts]);

  const filteredAttempts = useMemo(
    () =>
      skillFilter === 'all' ? attempts : attempts.filter((a) => a.skill === skillFilter),
    [attempts, skillFilter]
  );

  const priorityItems = useMemo(
    () =>
      responses
        .filter((r) => r.quadrant === 'misconception' || r.quadrant === 'gap')
        .slice(0, 8),
    [responses]
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="card-surface h-32 animate-pulse" />
        <div className="card-surface h-64 animate-pulse" />
      </div>
    );
  }

  const calMeta = overview ? getCalibrationMeta(overview.calibrationStatus) : null;
  const totalItems = overview
    ? overview.quadrants.mastery +
      overview.quadrants.underconfident +
      overview.quadrants.gap +
      overview.quadrants.misconception
    : 0;

  return (
    <div className="space-y-7">
      <section className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-blue-50 p-3 text-blue-600">
              <BarChart3 className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Personal Learning Analytics
              </p>
              <h1 className="text-2xl font-extrabold text-slate-900">Your Progress & CBM Report</h1>
              <p className="mt-0.5 text-sm text-slate-600">
                Track accuracy, confidence calibration, and priority areas to review.
              </p>
            </div>
          </div>

          {isGuest && (
            <Link to="/register" className="btn-primary text-xs">
              Create Account to Sync Cloud
            </Link>
          )}
        </div>
      </section>

      {!overview ? (
        <section className="card-surface p-12 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-blue-500" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">No Practice History Yet</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Complete your first Listening, Reading, or Speaking exercise to generate your personal
            CBM diagnostic report.
          </p>
          <Link to="/dashboard" className="btn-primary mt-6">
            Choose an Activity
          </Link>
        </section>
      ) : (
        <>
          {/* Overall Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card-surface p-5">
              <p className="text-xs font-semibold text-slate-500">Total Attempts</p>
              <p className="mt-1.5 text-3xl font-extrabold text-slate-900">{attempts.length}</p>
            </div>
            <div className="card-surface p-5">
              <p className="text-xs font-semibold text-slate-500">Average Accuracy</p>
              <p className="mt-1.5 text-3xl font-extrabold text-blue-600">{overview.avgAccuracy}%</p>
            </div>
            <div className="card-surface p-5">
              <p className="text-xs font-semibold text-slate-500">Cumulative CBM Score</p>
              <p
                className={`mt-1.5 text-3xl font-extrabold ${
                  overview.totalCbm < 0 ? 'text-rose-600' : 'text-slate-900'
                }`}
              >
                {overview.totalCbm > 0 ? `+${overview.totalCbm}` : overview.totalCbm}
              </p>
            </div>
            <div className="card-surface p-5">
              <p className="text-xs font-semibold text-slate-500">Overall Calibration</p>
              <div className="mt-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${calMeta.badgeClass}`}
                >
                  <Compass className="h-3.5 w-3.5" />
                  {calMeta.label}
                </span>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">
                Avg Bias: {overview.avgBias > 0 ? `+${overview.avgBias}%` : `${overview.avgBias}%`}
              </p>
            </div>
          </div>

          {/* 4-Quadrant Diagnostic Distribution */}
          <section className="card-surface p-6">
            <h2 className="text-base font-bold text-slate-900">Your CBM Diagnostic Profile</h2>
            <p className="mt-1 text-xs text-slate-500">{calMeta.explanation}</p>

            {totalItems > 0 && (
              <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
                {['mastery', 'underconfident', 'gap', 'misconception'].map((qKey) => {
                  const pct = (overview.quadrants[qKey] / totalItems) * 100;
                  if (pct <= 0) return null;
                  return (
                    <div
                      key={qKey}
                      style={{ width: `${pct}%` }}
                      className={QUADRANT_META[qKey].barClass}
                      title={`${QUADRANT_META[qKey].label}: ${overview.quadrants[qKey]}`}
                    />
                  );
                })}
              </div>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {['mastery', 'underconfident', 'gap', 'misconception'].map((qKey) => {
                const meta = QUADRANT_META[qKey];
                const count = overview.quadrants[qKey];
                const pct = totalItems ? Math.round((count / totalItems) * 100) : 0;
                return (
                  <div key={qKey} className={`rounded-2xl border p-4 ${meta.badgeClass}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">{meta.label}</span>
                      <span className="text-lg font-extrabold">{count}</span>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold opacity-80">{pct}% of items</p>
                    <p className="mt-1.5 text-[11px] leading-relaxed opacity-85">
                      {meta.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Skill Breakdown */}
          <section className="grid gap-4 md:grid-cols-3">
            {overview.bySkill.map((s) => {
              const Icon =
                s.skill === 'listening' ? Headphones : s.skill === 'reading' ? BookOpen : Mic;
              return (
                <div key={s.skill} className="card-surface p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-sm font-bold capitalize text-slate-900">{s.skill}</h3>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">
                      {s.count} {s.count === 1 ? 'attempt' : 'attempts'}
                    </span>
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="text-[11px] text-slate-500">Avg. Accuracy</p>
                      <p className="text-xl font-extrabold text-slate-900">
                        {s.avgAccuracy !== null ? `${s.avgAccuracy}%` : '—'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-slate-500">CBM Total</p>
                      <p className="text-xl font-extrabold text-blue-600">
                        {s.cbmTotal > 0 ? `+${s.cbmTotal}` : s.cbmTotal}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Priority Review Box: Misconceptions & Gaps */}
          {priorityItems.length > 0 && (
            <section className="card-surface p-6">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
                <h2 className="text-base font-bold text-slate-900">
                  Priority Items to Review (Misconceptions & Knowledge Gaps)
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Focusing on items marked &ldquo;Misconception Alert&rdquo; (high confidence yet
                incorrect) produces the fastest improvement.
              </p>

              <div className="mt-4 space-y-3">
                {priorityItems.map((item) => {
                  const meta = QUADRANT_META[item.quadrant] || QUADRANT_META.gap;
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-800">
                          [{item.skill.toUpperCase()}] {item.item_label}
                        </p>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                        >
                          {meta.label} · C{item.confidence_level} ({item.cbm_points} pts)
                        </span>
                      </div>
                      <div className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
                        <p className="text-slate-600">
                          <strong className="text-rose-700">Your Answer:</strong>{' '}
                          {item.user_answer || '—'}
                        </p>
                        <p className="text-slate-600">
                          <strong className="text-emerald-700">Target Answer:</strong>{' '}
                          {item.expected_answer || '—'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Complete Attempt History Table */}
          <section className="card-surface overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
              <h2 className="text-base font-bold text-slate-900">Exercise History</h2>
              <div className="flex flex-wrap gap-1.5">
                {['all', 'listening', 'reading', 'speaking'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSkillFilter(tab)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition ${
                      skillFilter === tab
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Exercise</th>
                    <th className="px-5 py-3.5">Skill / Level</th>
                    <th className="px-5 py-3.5">Accuracy</th>
                    <th className="px-5 py-3.5">CBM Score</th>
                    <th className="px-5 py-3.5">Calibration</th>
                    <th className="px-5 py-3.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAttempts.map((a) => {
                    const cMeta = getCalibrationMeta(a.calibration_status);
                    return (
                      <tr key={a.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5 font-semibold text-slate-800">
                          {a.exercise_title}
                        </td>
                        <td className="px-5 py-3.5 text-xs capitalize text-slate-600">
                          {a.skill} · {a.level}
                        </td>
                        <td className="px-5 py-3.5 font-bold text-slate-900">{a.accuracy_pct}%</td>
                        <td
                          className={`px-5 py-3.5 font-bold ${
                            a.cbm_score < 0 ? 'text-rose-600' : 'text-blue-700'
                          }`}
                        >
                          {a.cbm_score > 0 ? `+${a.cbm_score}` : a.cbm_score} / +{a.cbm_max_score}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${cMeta.badgeClass}`}
                          >
                            {cMeta.label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                          {new Date(a.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}