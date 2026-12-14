import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Download, Filter, RefreshCw } from 'lucide-react';
import { downloadCsv } from '../../lib/csv';
import { supabase } from '../../lib/supabase';

export default function AdminAnalytics() {
  const [responses, setResponses] = useState([]);
  const [attemptsMap, setAttemptsMap] = useState({});
  const [loading, setLoading] = useState(true);

  const [skillFilter, setSkillFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [sortBy, setSortBy] = useState('misconceptions');
  const [autoOnly, setAutoOnly] = useState(false);

  const loadAnalytics = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);

    const [rRes, aRes] = await Promise.all([
      supabase
        .from('item_responses')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(2000),
      supabase.from('test_attempts').select('id, assessment_mode'),
    ]);

    const aMap = {};
    for (const a of aRes.data || []) {
      aMap[a.id] = a.assessment_mode;
    }
    setAttemptsMap(aMap);
    setResponses(rRes.data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const itemStats = useMemo(() => {
    const filtered = responses.filter((r) => {
      if (skillFilter !== 'all' && r.skill !== skillFilter) return false;
      if (levelFilter !== 'all' && r.level !== levelFilter) return false;
      if (autoOnly && attemptsMap[r.attempt_id] === 'self_assessed') return false;
      return true;
    });

    const groups = {};

    for (const r of filtered) {
      const key = `${r.skill}::${r.exercise_title}::${r.item_key}`;
      if (!groups[key]) {
        groups[key] = {
          key,
          exerciseTitle: r.exercise_title,
          skill: r.skill,
          level: r.level,
          itemLabel: r.item_label,
          total: 0,
          correct: 0,
          wrong: 0,
          confSum: 0,
          cbmSum: 0,
          mastery: 0,
          underconfident: 0,
          gap: 0,
          misconception: 0,
        };
      }
      const g = groups[key];
      g.total += 1;
      if (r.is_correct) g.correct += 1;
      else g.wrong += 1;
      g.confSum += Number(r.confidence_level) || 1;
      g.cbmSum += Number(r.cbm_points) || 0;
      if (g[r.quadrant] !== undefined) g[r.quadrant] += 1;
    }

    const list = Object.values(groups).map((g) => {
      const errorRate = Math.round((g.wrong / g.total) * 100);
      const misconceptionRate = Math.round((g.misconception / g.total) * 100);
      const avgConfidence = Number((g.confSum / g.total).toFixed(2));
      const avgCbm = Number((g.cbmSum / g.total).toFixed(2));

      let diagnosis = 'Healthy Mastery';
      let diagClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';

      if (misconceptionRate >= 25 || g.misconception >= 2) {
        diagnosis = 'High Misconception Trap';
        diagClass = 'bg-rose-50 text-rose-700 border-rose-200';
      } else if (errorRate >= 50) {
        diagnosis = 'High Difficulty Item';
        diagClass = 'bg-amber-50 text-amber-800 border-amber-200';
      } else if (g.underconfident > g.mastery) {
        diagnosis = 'Students Underconfident';
        diagClass = 'bg-blue-50 text-blue-700 border-blue-200';
      }

      return {
        ...g,
        errorRate,
        misconceptionRate,
        avgConfidence,
        avgCbm,
        diagnosis,
        diagClass,
      };
    });

    list.sort((a, b) => {
      if (sortBy === 'errorRate') return b.errorRate - a.errorRate || b.total - a.total;
      if (sortBy === 'attempts') return b.total - a.total;
      if (sortBy === 'lowestCbm') return a.avgCbm - b.avgCbm;
      return b.misconceptionRate - a.misconceptionRate || b.misconception - a.misconception;
    });

    return list;
  }, [responses, attemptsMap, skillFilter, levelFilter, sortBy, autoOnly]);

  const handleExport = () => {
    if (!itemStats.length) return;
    downloadCsv(
      'listenup-cbm-item-analytics.csv',
      [
        'Skill',
        'Level',
        'Exercise',
        'Item Question',
        'Responses',
        'Error Rate (%)',
        'Avg Confidence (C1-C3)',
        'C3 Misconceptions',
        'Misconception Rate (%)',
        'Underconfident (C1 Correct)',
        'Mastery',
        'Avg CBM Points',
        'Diagnostic Flag',
      ],
      itemStats.map((it) => [
        it.skill,
        it.level,
        it.exerciseTitle,
        it.itemLabel,
        it.total,
        it.errorRate,
        it.avgConfidence,
        it.misconception,
        it.misconceptionRate,
        it.underconfident,
        it.mastery,
        it.avgCbm,
        it.diagnosis,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">CBM Item-Level Analytics</h1>
          <p className="mt-1 text-sm text-slate-600">
            Identify which questions trigger the most errors, overconfident misconceptions (C3
            wrong), or low-confidence hesitation (C1 right).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={loadAnalytics} className="btn-outline">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={!itemStats.length}
            className="btn-primary"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <section className="card-surface flex flex-wrap items-center gap-3 p-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
          <Filter className="h-4 w-4" />
          Filters:
        </div>

        <select
          value={skillFilter}
          onChange={(e) => setSkillFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="all">All Skills</option>
          <option value="listening">Listening</option>
          <option value="reading">Reading</option>
          <option value="speaking">Speaking</option>
        </select>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="all">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="misconceptions">Sort: Highest Misconception Rate</option>
          <option value="errorRate">Sort: Highest Error Rate</option>
          <option value="lowestCbm">Sort: Lowest Avg CBM Score</option>
          <option value="attempts">Sort: Most Attempted</option>
        </select>

        <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600">
          <input
            type="checkbox"
            checked={autoOnly}
            onChange={(e) => setAutoOnly(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />
          Auto-graded only (exclude self-check)
        </label>
      </section>

      {/* Item Analysis Table */}
      <section className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading CBM analytics...</div>
        ) : itemStats.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No item responses match the selected filters yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Question / Item</th>
                  <th className="px-4 py-3.5">Responses</th>
                  <th className="px-4 py-3.5">Error Rate</th>
                  <th className="px-4 py-3.5">Avg Conf.</th>
                  <th className="px-4 py-3.5">C3 Misconception</th>
                  <th className="px-4 py-3.5">Avg CBM</th>
                  <th className="px-5 py-3.5">Pedagogical Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {itemStats.map((it) => (
                  <tr key={it.key} className="hover:bg-slate-50/70">
                    <td className="max-w-sm px-5 py-3.5">
                      <span className="inline-block rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase text-blue-700">
                        {it.skill} · {it.level}
                      </span>
                      <p className="mt-1 text-xs font-bold text-slate-900">{it.itemLabel}</p>
                      <p className="text-[11px] text-slate-400">{it.exerciseTitle}</p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-700">{it.total}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`font-bold ${
                          it.errorRate >= 50 ? 'text-rose-600' : 'text-slate-800'
                        }`}
                      >
                        {it.errorRate}%
                      </span>
                      <span className="block text-[11px] text-slate-400">
                        {it.wrong} wrong
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-700">
                      C{it.avgConfidence}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          it.misconception > 0 ? 'text-rose-600' : 'text-slate-400'
                        }`}
                      >
                        {it.misconception > 0 && <AlertTriangle className="h-3.5 w-3.5" />}
                        {it.misconceptionRate}% ({it.misconception})
                      </span>
                    </td>
                    <td
                      className={`px-4 py-3.5 font-bold ${
                        it.avgCbm < 0 ? 'text-rose-600' : 'text-blue-700'
                      }`}
                    >
                      {it.avgCbm > 0 ? `+${it.avgCbm}` : it.avgCbm}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${it.diagClass}`}
                      >
                        {it.diagnosis}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}