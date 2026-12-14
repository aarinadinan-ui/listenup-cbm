import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart2,
  BookMarked,
  CheckCircle2,
  Users,
  UsersRound,
} from 'lucide-react';
import { getCalibrationMeta } from '../../lib/cbm';
import { supabase } from '../../lib/supabase';

export default function AdminOverview() {
  const [profiles, setProfiles] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const [pRes, eRes, aRes, rRes] = await Promise.all([
        supabase.from('profiles').select('id, full_name, email, role'),
        supabase.from('exercises').select('id, skill, is_published'),
        supabase
          .from('test_attempts')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(200),
        supabase
          .from('item_responses')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(500),
      ]);

      if (!active) return;
      setProfiles(pRes.data || []);
      setExercises(eRes.data || []);
      setAttempts(aRes.data || []);
      setResponses(rRes.data || []);
      setLoading(false);
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const profileMap = useMemo(() => {
    const map = {};
    for (const p of profiles) map[p.id] = p;
    return map;
  }, [profiles]);

  const metrics = useMemo(() => {
    const studentCount = profiles.filter((p) => p.role === 'student').length;
    const totalAttempts = attempts.length;
    const avgAccuracy = totalAttempts
      ? Math.round(attempts.reduce((s, a) => s + (Number(a.accuracy_pct) || 0), 0) / totalAttempts)
      : 0;
    const totalMisconceptions = responses.filter((r) => r.quadrant === 'misconception').length;

    // Top misconception hotspots grouped by item
    const itemMap = {};
    for (const r of responses) {
      const key = `${r.skill}::${r.exercise_title}::${r.item_key}`;
      if (!itemMap[key]) {
        itemMap[key] = {
          key,
          skill: r.skill,
          level: r.level,
          label: r.item_label,
          total: 0,
          wrong: 0,
          misconceptions: 0,
        };
      }
      itemMap[key].total += 1;
      if (!r.is_correct) itemMap[key].wrong += 1;
      if (r.quadrant === 'misconception') itemMap[key].misconceptions += 1;
    }

    const hotspots = Object.values(itemMap)
      .filter((x) => x.misconceptions > 0 || x.wrong > 0)
      .sort((a, b) => b.misconceptions - a.misconceptions || b.wrong - a.wrong)
      .slice(0, 5);

    return {
      studentCount,
      totalAttempts,
      avgAccuracy,
      totalMisconceptions,
      publishedExercises: exercises.filter((e) => e.is_published).length,
      totalExercises: exercises.length,
      hotspots,
    };
  }, [profiles, exercises, attempts, responses]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="card-surface h-28 animate-pulse" />
          ))}
        </div>
        <div className="card-surface h-64 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Admin Overview</h1>
        <p className="mt-1 text-sm text-slate-600">
          Monitor student learning outcomes, CBM misconception alerts, and manage your question bank.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Students
            </span>
            <Users className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{metrics.studentCount}</p>
          <p className="mt-1 text-xs text-slate-500">Registered student accounts</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Completed Tests
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{metrics.totalAttempts}</p>
          <p className="mt-1 text-xs text-slate-500">Avg accuracy: {metrics.avgAccuracy}%</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Misconceptions (C3)
            </span>
            <AlertTriangle className="h-5 w-5 text-rose-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-rose-600">
            {metrics.totalMisconceptions}
          </p>
          <p className="mt-1 text-xs text-slate-500">High-confidence wrong answers</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Question Bank
            </span>
            <BookMarked className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {metrics.publishedExercises}
            <span className="text-sm font-semibold text-slate-400"> / {metrics.totalExercises}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Published exercises across 3 skills</p>
        </div>
      </div>

      {/* Quick Shortcuts */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link
          to="/admin/analytics"
          className="card-surface flex items-center justify-between p-5 transition hover:border-blue-300 hover:bg-blue-50/40"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <BarChart2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">CBM Item Analytics</p>
              <p className="text-xs text-slate-500">Inspect hardest items & C3 traps</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-blue-600" />
        </Link>

        <Link
          to="/admin/questions"
          className="card-surface flex items-center justify-between p-5 transition hover:border-blue-300 hover:bg-blue-50/40"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <BookMarked className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Manage Questions</p>
              <p className="text-xs text-slate-500">Add, edit, or upload MP3 audio</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-blue-600" />
        </Link>

        <Link
          to="/admin/team"
          className="card-surface flex items-center justify-between p-5 transition hover:border-blue-300 hover:bg-blue-50/40"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <UsersRound className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Edit About Us Team</p>
              <p className="text-xs text-slate-500">Add unlimited members & photos</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-blue-600" />
        </Link>
      </div>

      {/* Top Misconception Hotspots */}
      <section className="card-surface p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Top Misconception & Error Hotspots
            </h2>
            <p className="text-xs text-slate-500">
              Items where students most frequently answered incorrectly—especially with high
              confidence (C3).
            </p>
          </div>
          <Link to="/admin/analytics" className="text-xs font-bold text-blue-600 hover:underline">
            Full Analytics →
          </Link>
        </div>

        {metrics.hotspots.length === 0 ? (
          <p className="mt-5 rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
            No error or misconception data recorded yet. Once students submit exercises, diagnostic
            hotspots appear automatically here.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {metrics.hotspots.map((item) => (
              <div
                key={item.key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 px-4 py-3"
              >
                <div className="min-w-0">
                  <span className="mr-2 rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase text-blue-700">
                    {item.skill} · {item.level}
                  </span>
                  <span className="text-xs font-semibold text-slate-800">{item.label}</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-rose-700">
                    {item.misconceptions} C3 Misconceptions
                  </span>
                  <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-slate-700">
                    {Math.round((item.wrong / item.total) * 100)}% Wrong ({item.wrong}/{item.total})
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Attempts */}
      <section className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <h2 className="text-base font-bold text-slate-900">Recent Student Activity</h2>
          <Link to="/admin/students" className="text-xs font-bold text-blue-600 hover:underline">
            All Students →
          </Link>
        </div>

        {attempts.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No student attempts yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Exercise</th>
                  <th className="px-5 py-3">Accuracy</th>
                  <th className="px-5 py-3">CBM</th>
                  <th className="px-5 py-3">Calibration</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attempts.slice(0, 8).map((a) => {
                  const student = profileMap[a.user_id];
                  const cal = getCalibrationMeta(a.calibration_status);
                  return (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-semibold text-slate-800">
                        {student?.full_name || 'Student'}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">{a.exercise_title}</span>
                        <span className="block capitalize text-slate-400">
                          {a.skill} · {a.level}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-bold text-slate-900">{a.accuracy_pct}%</td>
                      <td
                        className={`px-5 py-3 font-bold ${
                          a.cbm_score < 0 ? 'text-rose-600' : 'text-blue-700'
                        }`}
                      >
                        {a.cbm_score > 0 ? `+${a.cbm_score}` : a.cbm_score}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${cal.badgeClass}`}
                        >
                          {cal.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-500">
                        {new Date(a.created_at).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}