import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Headphones,
  Mic,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated, isAdmin, enterGuestMode } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-blue-50/90 via-slate-50 to-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-bold text-blue-700 shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                CEFR A1–C1 · Confidence-Based Marking (CBM)
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
                Learn English with{' '}
                <span className="text-blue-600">Clarity, Confidence,</span> and Real Feedback.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Practice <strong>Listening</strong>, <strong>Reading</strong>, and{' '}
                <strong>Speaking</strong> in one calm workspace. Powered by{' '}
                <strong>Confidence-Based Marking (CBM)</strong> so you do not just see right or
                wrong—you discover what you truly master and where misconceptions hide.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                {isAuthenticated ? (
                  <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn-primary px-6 py-3 text-base">
                    Continue Learning
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="btn-primary px-6 py-3 text-base">
                      Start Learning Free
                      <ArrowRight className="h-5 w-5" />
                    </Link>
                    <Link
                      to="/dashboard"
                      onClick={enterGuestMode}
                      className="btn-outline px-6 py-3 text-base"
                    >
                      Try Guest Preview
                    </Link>
                  </>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  48+ Curated CEFR Exercises
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  Natural Voice Engine
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  Student & Lecturer CBM Reports
                </span>
              </div>
            </div>

            {/* Visual Preview Card inspired by "Let's Learn English!" mockup */}
            <div className="lg:col-span-5">
              <div className="card-surface p-6 sm:p-7">
                <p className="text-xl font-extrabold text-blue-600">Let&apos;s Learn English!</p>
                <p className="mt-1 text-sm text-slate-500">
                  Choose your activity and start learning.
                </p>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="flex flex-col items-center rounded-2xl bg-blue-50/90 px-3 py-5 text-center">
                    <Headphones className="h-9 w-9 text-blue-600" />
                    <span className="mt-3 text-sm font-bold text-slate-900">Listening</span>
                    <span className="mt-1 text-[11px] font-medium text-blue-700">Listen & Type</span>
                  </div>

                  <div className="flex flex-col items-center rounded-2xl bg-slate-100 px-3 py-5 text-center">
                    <BookOpen className="h-9 w-9 text-slate-600" />
                    <span className="mt-3 text-sm font-bold text-slate-900">Reading</span>
                    <span className="mt-1 text-[11px] font-medium text-slate-600">
                      Read & Understand
                    </span>
                  </div>

                  <div className="flex flex-col items-center rounded-2xl bg-blue-50/90 px-3 py-5 text-center">
                    <Mic className="h-9 w-9 text-blue-600" />
                    <span className="mt-3 text-sm font-bold text-slate-900">Speaking</span>
                    <span className="mt-1 text-[11px] font-medium text-blue-700">Read & Speak</span>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>CBM Calibration Insight</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] text-emerald-700">
                      Well-Calibrated
                    </span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-white p-2 shadow-sm">
                      <span className="block text-[10px] text-slate-400">C1 Low</span>
                      <span className="text-xs font-bold text-slate-700">+1 / 0</span>
                    </div>
                    <div className="rounded-lg bg-white p-2 shadow-sm">
                      <span className="block text-[10px] text-slate-400">C2 Medium</span>
                      <span className="text-xs font-bold text-blue-700">+2 / -2</span>
                    </div>
                    <div className="rounded-lg bg-white p-2 shadow-sm">
                      <span className="block text-[10px] text-slate-400">C3 High</span>
                      <span className="text-xs font-bold text-indigo-700">+3 / -6</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Core Skills Section */}
      <section id="features" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Three Integrated Activities
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Built for Real English Mastery
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Every module spans Beginner (A1–A2), Intermediate (B1–B2), and Advanced (C1) levels
              with immediate, actionable diagnostics.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="card-surface p-7">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Headphones className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">Listening · Listen & Type</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Listen to natural English audio with adjustable speed, transcribe what you hear,
                and inspect exact word-by-word accuracy with smart contraction matching.
              </p>
            </div>

            <div className="card-surface p-7">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                <BookOpen className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">
                Reading · Read & Understand
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Read engaging English stories, identify characters, uncover the moral (amanat), and
                review detailed explanations for every question.
              </p>
            </div>

            <div className="card-surface p-7">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Mic className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">Speaking · Read & Speak</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Record your voice reading curated English sentences with phonetic tips, replay your
                own recording, and receive instant speech accuracy feedback.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CBM Explanation Section */}
      <section id="cbm-method" className="border-t border-slate-200/70 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                <ShieldCheck className="h-4 w-4" />
                Why Confidence-Based Marking?
              </div>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                Smarter Than Simple Right or Wrong
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                Standard tests cannot tell the difference between a lucky guess and true mastery, or
                between an honest doubt and a dangerous misconception. ListenUp! applies the{' '}
                <strong>Gardner-Medwin CBM rubric</strong> to give both learners and educators
                crystal-clear insight.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                <p className="text-sm font-bold text-emerald-800">1. Mastery (Correct + C2/C3)</p>
                <p className="mt-1.5 text-xs leading-relaxed text-emerald-900/80">
                  Accurate answer backed by solid confidence. Highest CBM reward (+2 / +3).
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
                <p className="text-sm font-bold text-amber-800">2. Underconfident (Correct + C1)</p>
                <p className="mt-1.5 text-xs leading-relaxed text-amber-900/80">
                  Right answer despite low confidence (+1). Signals knowledge that needs reassurance.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-100/80 p-5">
                <p className="text-sm font-bold text-slate-800">3. Knowledge Gap (Wrong + C1/C2)</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  Honest awareness of uncertainty (0 / -2). Safe signal showing what to study next.
                </p>
              </div>
              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5">
                <p className="text-sm font-bold text-rose-800">
                  4. Misconception Alert (Wrong + C3)
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-rose-900/80">
                  High certainty on an incorrect answer (-6). Immediately highlighted for both
                  student review and lecturer analytics.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 rounded-3xl bg-gradient-to-r from-blue-600 to-blue-700 p-8 text-white sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-2xl font-extrabold">Ready to test your ears, reading & voice?</h3>
                <p className="mt-1.5 text-sm text-blue-100">
                  Create a free student account in seconds to save your CBM progress in the cloud.
                </p>
              </div>
              <Link
                to={isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/register'}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
              >
                <BarChart3 className="h-4 w-4" />
                {isAuthenticated ? 'Open Workspace' : 'Create Free Account'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}