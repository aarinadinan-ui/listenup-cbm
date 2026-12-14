import { CheckCircle2, Cloud, Compass, HardDrive, Lightbulb } from 'lucide-react';
import { getCalibrationMeta, QUADRANT_META } from '../lib/cbm';

export default function CbmResultCard({
  summary,
  savedToCloud = false,
  assessmentMode = 'auto',
  title = 'Your CBM Diagnostic Report',
}) {
  if (!summary) return null;

  const calMeta = getCalibrationMeta(summary.calibrationStatus);
  const quadrants = ['mastery', 'underconfident', 'gap', 'misconception'];

  return (
    <div className="card-surface overflow-hidden">
      <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50/80 via-slate-50 to-white px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Exercise Completed · CBM Evaluation
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">{title}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {assessmentMode === 'self_assessed' && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                Self-Assessed Mode
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                savedToCloud
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-slate-100 text-slate-600'
              }`}
            >
              {savedToCloud ? <Cloud className="h-3.5 w-3.5" /> : <HardDrive className="h-3.5 w-3.5" />}
              {savedToCloud ? 'Saved to Cloud Progress' : 'Guest Mode (Saved Locally)'}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-6 p-6">
        {/* Core Metrics */}
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-xs font-medium text-slate-500">Accuracy Score</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">{summary.accuracyPct}%</p>
            <p className="mt-0.5 text-[11px] text-slate-500">Objective correctness</p>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
            <p className="text-xs font-medium text-blue-700">CBM Score</p>
            <p
              className={`mt-1 text-2xl font-extrabold ${
                summary.cbmScore < 0 ? 'text-rose-600' : 'text-blue-700'
              }`}
            >
              {summary.cbmScore > 0 ? `+${summary.cbmScore}` : summary.cbmScore}
              <span className="text-sm font-semibold text-slate-400"> / +{summary.cbmMaxScore}</span>
            </p>
            <p className="mt-0.5 text-[11px] text-blue-700/80">Confidence-weighted points</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-xs font-medium text-slate-500">Avg. Confidence</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">C{summary.avgConfidence}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">Scale C1 (Low) – C3 (High)</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-xs font-medium text-slate-500">Calibration Profile</p>
            <div className="mt-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${calMeta.badgeClass}`}
              >
                <Compass className="h-3.5 w-3.5" />
                {calMeta.label}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Bias: {summary.calibrationBias > 0 ? `+${summary.calibrationBias}%` : `${summary.calibrationBias}%`}
            </p>
          </div>
        </div>

        {/* 4 CBM Diagnostic Quadrants */}
        <div>
          <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            CBM Diagnostic Breakdown
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {quadrants.map((qKey) => {
              const meta = QUADRANT_META[qKey];
              const count = summary.counts[qKey] || 0;
              return (
                <div
                  key={qKey}
                  className={`rounded-xl border p-3.5 ${
                    count > 0 ? meta.badgeClass : 'border-slate-200 bg-white text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{meta.label}</span>
                    <span className="text-lg font-extrabold">{count}</span>
                  </div>
                  <p className="mt-1 text-[11px] opacity-85">{meta.shortLabel}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Personalized Advice Box */}
        <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">What This Result Means for You</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">{summary.studentAdvice}</p>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />
                {calMeta.explanation}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}