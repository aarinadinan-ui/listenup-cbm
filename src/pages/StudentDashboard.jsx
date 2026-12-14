import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Compass,
  Headphones,
  Mic,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getCalibrationMeta } from '../lib/cbm';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export default function StudentDashboard() {
  const { profile, isGuest, fetchMyProgress } = useAuth();
  const [attempts, setAttempts] = useState([]);
  const [counts, setCounts] = useState({ listening: 18, reading: 12, speaking: 18 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadData() {
      const [{ attempts: myAttempts }] = await Promise.all([fetchMyProgress()]);

      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase
          .from('exercises')
          .select('skill')
          .eq('is_published', true);

        if (active && data && data.length > 0) {
          setCounts({
            listening: data.filter((x) => x.skill === 'listening').length,
            reading: data.filter((x) => x.skill === 'reading').length,
            speaking: data.filter((x) => x.skill === 'speaking').length,
          });
        }
      }

      if (active) {
        setAttempts(myAttempts || []);
        setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [fetchMyProgress]);

  const stats = useMemo(() => {
    if (!attempts.length) {
      return {
        total: 0,
        avgAccuracy: null,
        totalCbm: 0,
        calibrationStatus: 'Well-Calibrated',
      };
    }

    const avgAccuracy = Math.round(
      attempts.reduce((sum, a) => sum + (Number(a.accuracy_pct) || 0), 0) / attempts.length
    );
    const totalCbm = attempts.reduce((sum, a) => sum + (Number(a.cbm_score) || 0), 0);
    const avgBias =
      attempts.reduce((sum, a) => sum + (Number(a.calibration_bias) || 0), 0) / attempts.length;

    let calibrationStatus = 'Well-Calibrated';
    if (avgBias > 12) calibrationStatus = 'Overconfident';
    else if (avgBias < -12) calibrationStatus = 'Underconfident';

    return { total: attempts.length, avgAccuracy, totalCbm, calibrationStatus };
  }, [attempts]);

  const calMeta = getCalibrationMeta(stats.calibrationStatus);
  const firstName = isGuest
    ? 'Guest'
    : (profile?.full_name || 'Student').trim().split(' ')[0];

  const activities = [
    {
      to: '/listening',
      title: 'Listening',
      subtitle: 'Listen & Type',
      desc: 'Train your ears with natural audio and word-by-word accuracy scoring.',
      count: `${counts.listening} Exercises`,
      icon: Headphones,
      cardClass: 'bg-blue-50/90 border-blue-100 hover:border-blue-300 hover:bg-blue-50',
      iconClass: 'text-blue-600',
      subClass: 'text-blue-700',
    },
    {
      to: '/reading',
      title: 'Reading',
      subtitle: 'Read & Understand',
      desc: 'Explore stories, identify characters & moral lessons with CBM checks.',
      count: `${counts.reading} Stories`,
      icon: BookOpen,
      cardClass: 'bg-slate-100/90 border-slate-200 hover:border-slate-300 hover:bg-slate-100',
      iconClass: 'text-slate-600',
      subClass: 'text-slate-600',
    },
    {
      to: '/speaking',
      title: 'Speaking',
      subtitle: 'Read & Speak',
      desc: 'Read short sentences aloud, record your voice, and test pronunciation.',
      count: `${counts.speaking} Drills`,
      icon: Mic,
      cardClass: 'bg-blue-50/90 border-blue-100 hover:border-blue-300 hover:bg-blue-50',
      iconClass: 'text-blue-600',
      subClass: 'text-blue-700',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Main Activity Hub inspired by the "Let's Learn English!" mockup */}
      <section className="card-surface p-6 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <Sparkles className="h-3.5 w-3.5" />
              Welcome back, {firstName}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-blue-600 sm:text-4xl">
              Let&apos;s Learn English!
            </h1>
            <p className="mt-2 text-base text-slate-600">
              Choose your activity and start learning at your own pace.
            </p>
          </div>

          <Link to="/progress" className="btn-secondary">
            <BarChart3 className="h-4 w-4" />
            View My Progress
          </Link>
        </div>

        {/* 3 Iconic Large-Icon Activity Columns */}
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {activities.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`group flex flex-col items-center rounded-3xl border p-7 text-center transition duration-200 hover:-translate-y-1 hover:shadow-md ${item.cardClass}`}
              >
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/85 shadow-sm transition group-hover:scale-105">
                  <Icon className={`h-11 w-11 stroke-[2] ${item.iconClass}`} />
                </div>

                <h2 className="mt-6 text-2xl font-extrabold text-slate-900">{item.title}</h2>
                <p className={`mt-1.5 text-base font-semibold ${item.subClass}`}>{item.subtitle}</p>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">{item.desc}</p>

                <div className="mt-6 flex w-full items-center justify-between border-t border-slate-900/5 pt-4 text-xs font-bold text-slate-700">
                  <span>{item.count}</span>
                  <span className="inline-flex items-center gap-1 text-blue-600 transition group-hover:translate-x-1">
                    Start
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Calm Learning Progress Snapshot */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="card-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Completed Exercises
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : stats.total}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across Listening, Reading & Speaking</p>
        </div>

        <div className="card-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Average Accuracy
          </p>
          <p className="mt-2 text-3xl font-extrabold text-blue-600">
            {loading ? '—' : stats.avgAccuracy !== null ? `${stats.avgAccuracy}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">Objective word & comprehension score</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total CBM Points
            </p>
            {stats.total > 0 && (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${calMeta.badgeClass}`}
              >
                <Compass className="h-3 w-3" />
                {calMeta.label}
              </span>
            )}
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : stats.totalCbm > 0 ? `+${stats.totalCbm}` : stats.totalCbm}
          </p>
          <p className="mt-1 text-xs text-slate-500">Confidence-Based Marking cumulative total</p>
        </div>
      </section>

      {/* CBM Friendly Reminder Strip */}
      <section className="card-surface border-blue-100 bg-gradient-to-r from-blue-50/70 via-white to-slate-50 p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Confidence-Based Marking (CBM) Guide
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Before submitting every answer, rate how certain you feel. Honest confidence helps
                you earn steady points and spot hidden misconceptions quickly.
              </p>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
              <p className="text-xs font-extrabold text-slate-700">C1 · Low</p>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-500">+1 / 0</p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-white px-3.5 py-2.5">
              <p className="text-xs font-extrabold text-blue-700">C2 · Medium</p>
              <p className="mt-0.5 text-[11px] font-semibold text-blue-600">+2 / -2</p>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5">
              <p className="text-xs font-extrabold text-indigo-700">C3 · High</p>
              <p className="mt-0.5 text-[11px] font-semibold text-indigo-600">+3 / -6</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}