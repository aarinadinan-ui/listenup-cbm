import { useState } from 'react';
import { HelpCircle, ShieldCheck } from 'lucide-react';
import { CBM_LEVELS } from '../lib/cbm';

export default function CbmSelector({
  value,
  onChange,
  disabled = false,
  compact = false,
  title = 'How confident are you in your answer?',
  showGuide = false,
}) {
  const [guideOpen, setGuideOpen] = useState(false);

  return (
    <div className={compact ? 'mt-4' : 'mt-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5'}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-semibold text-slate-800">{title}</span>
          <span className="rounded-full bg-blue-100/80 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
            Required (CBM)
          </span>
        </div>

        {showGuide && (
          <button
            type="button"
            onClick={() => setGuideOpen((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {guideOpen ? 'Hide CBM guide' : 'How CBM works?'}
          </button>
        )}
      </div>

      {guideOpen && (
        <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50/80 p-3.5 text-xs leading-relaxed text-slate-700">
          <p className="font-semibold text-blue-900">Confidence-Based Marking (Gardner-Medwin Standard)</p>
          <p className="mt-1">
            Be honest about your certainty <strong>before</strong> submitting. Guessing blindly with{' '}
            <strong>C3</strong> risks a <strong>-6</strong> misconception penalty, while choosing{' '}
            <strong>C1</strong> when unsure protects you from penalty (<strong>0</strong>) and helps diagnose your real learning needs.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {CBM_LEVELS.map((item) => {
          const isSelected = Number(value) === item.level;
          return (
            <button
              key={item.level}
              type="button"
              disabled={disabled}
              onClick={() => onChange(item.level)}
              className={`flex flex-col items-start rounded-xl border px-3.5 py-3 text-left transition ${
                isSelected
                  ? item.activeClass
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
              } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider">{item.code}</span>
                <span className="text-[11px] font-semibold opacity-80">{item.ruleText}</span>
              </div>
              <span className="mt-1 text-sm font-bold">{item.label}</span>
              {!compact && <span className="mt-0.5 text-xs opacity-75">{item.shortDesc}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}