import { useEffect, useMemo, useState } from 'react';
import { Download, Eye, Search, Shield, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getCalibrationMeta, QUADRANT_META } from '../../lib/cbm';
import { downloadCsv } from '../../lib/csv';
import { supabase } from '../../lib/supabase';

export default function AdminStudents() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [calFilter, setCalFilter] = useState('all');
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [updatingRole, setUpdatingRole] = useState('');

  const loadData = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [pRes, aRes, rRes] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('test_attempts').select('*').order('created_at', { ascending: false }),
      supabase
        .from('item_responses')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1000),
    ]);

    setProfiles(pRes.data || []);
    setAttempts(aRes.data || []);
    setResponses(rRes.data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const studentRows = useMemo(() => {
    return profiles
      .map((p) => {
        const myAttempts = attempts.filter((a) => a.user_id === p.id);
        const myResponses = responses.filter((r) => r.user_id === p.id);
        const count = myAttempts.length;

        const avgAccuracy = count
          ? Math.round(myAttempts.reduce((s, a) => s + (Number(a.accuracy_pct) || 0), 0) / count)
          : null;
        const totalCbm = myAttempts.reduce((s, a) => s + (Number(a.cbm_score) || 0), 0);
        const avgBias = count
          ? Number(
              (
                myAttempts.reduce((s, a) => s + (Number(a.calibration_bias) || 0), 0) / count
              ).toFixed(1)
            )
          : 0;
        const misconceptions = myResponses.filter((r) => r.quadrant === 'misconception').length;

        let calibrationStatus = 'No Data';
        if (count > 0) {
          calibrationStatus = 'Well-Calibrated';
          if (avgBias > 12 || (misconceptions >= 2 && avgAccuracy < 75)) {
            calibrationStatus = 'Overconfident';
          } else if (avgBias < -12 && misconceptions === 0) {
            calibrationStatus = 'Underconfident';
          }
        }

        return {
          ...p,
          attemptCount: count,
          avgAccuracy,
          totalCbm,
          avgBias,
          misconceptions,
          calibrationStatus,
          myAttempts,
          myResponses,
        };
      })
      .filter((row) => {
        const q = search.trim().toLowerCase();
        if (q) {
          const hay = `${row.full_name} ${row.email} ${row.student_id_number}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (calFilter !== 'all' && row.calibrationStatus !== calFilter) return false;
        return true;
      });
  }, [profiles, attempts, responses, search, calFilter]);

  const selectedStudent = useMemo(
    () => studentRows.find((r) => r.id === selectedStudentId) || null,
    [studentRows, selectedStudentId]
  );

  const toggleRole = async (row) => {
    if (!supabase || row.id === user?.id) return;
    const nextRole = row.role === 'admin' ? 'student' : 'admin';
    if (!window.confirm(`Change ${row.full_name}'s role to ${nextRole.toUpperCase()}?`)) return;

    setUpdatingRole(row.id);
    const { error } = await supabase
      .from('profiles')
      .update({ role: nextRole })
      .eq('id', row.id);
    setUpdatingRole('');

    if (error) {
      alert(error.message);
    } else {
      loadData();
    }
  };

  const handleExportCsv = () => {
    if (!studentRows.length) return;
    downloadCsv(
      'listenup-student-cbm-report.csv',
      [
        'Full Name',
        'Email',
        'Student ID / NIM',
        'Role',
        'Attempts',
        'Avg Accuracy (%)',
        'Total CBM Points',
        'Calibration Status',
        'Avg Bias (%)',
        'C3 Misconceptions',
      ],
      studentRows.map((s) => [
        s.full_name,
        s.email,
        s.student_id_number,
        s.role,
        s.attemptCount,
        s.avgAccuracy ?? '',
        s.totalCbm,
        s.calibrationStatus,
        s.avgBias,
        s.misconceptions,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Student CBM Reports</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review individual student performance, confidence calibration profiles, and export grades.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={!studentRows.length}
          className="btn-primary"
        >
          <Download className="h-4 w-4" />
          Export Student CSV
        </button>
      </div>

      {/* Search & Filter */}
      <div className="card-surface flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or NIM..."
            className="input-field pl-10"
          />
        </div>

        <select
          value={calFilter}
          onChange={(e) => setCalFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700"
        >
          <option value="all">All Calibration Profiles</option>
          <option value="Well-Calibrated">Well-Calibrated</option>
          <option value="Overconfident">Overconfident</option>
          <option value="Underconfident">Underconfident</option>
          <option value="No Data">No Attempts Yet</option>
        </select>
      </div>

      {/* Table */}
      <section className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading students...</div>
        ) : studentRows.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No matching accounts found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Attempts</th>
                  <th className="px-4 py-3.5">Avg Accuracy</th>
                  <th className="px-4 py-3.5">CBM Total</th>
                  <th className="px-4 py-3.5">Calibration</th>
                  <th className="px-4 py-3.5">C3 Misconceptions</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentRows.map((row) => {
                  const calMeta =
                    row.calibrationStatus !== 'No Data'
                      ? getCalibrationMeta(row.calibrationStatus)
                      : null;

                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-slate-900">{row.full_name}</p>
                        <p className="text-xs text-slate-500">
                          {row.email}
                          {row.student_id_number ? ` · ${row.student_id_number}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                            row.role === 'admin'
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {row.role}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-700">
                        {row.attemptCount}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900">
                        {row.avgAccuracy !== null ? `${row.avgAccuracy}%` : '—'}
                      </td>
                      <td
                        className={`px-4 py-3.5 font-bold ${
                          row.totalCbm < 0 ? 'text-rose-600' : 'text-blue-700'
                        }`}
                      >
                        {row.attemptCount > 0
                          ? row.totalCbm > 0
                            ? `+${row.totalCbm}`
                            : row.totalCbm
                          : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        {calMeta ? (
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${calMeta.badgeClass}`}
                          >
                            {calMeta.label}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">No data</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-rose-600">
                        {row.misconceptions > 0 ? row.misconceptions : '0'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedStudentId(row.id)}
                            className="btn-secondary px-3 py-1.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Inspect
                          </button>
                          {row.id !== user?.id && (
                            <button
                              type="button"
                              disabled={updatingRole === row.id}
                              onClick={() => toggleRole(row)}
                              className="btn-outline px-2.5 py-1.5 text-xs"
                              title="Toggle Student / Admin role"
                            >
                              <Shield className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]">
          <div className="card-surface flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {selectedStudent.full_name}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedStudent.email}
                  {selectedStudent.student_id_number
                    ? ` · NIM ${selectedStudent.student_id_number}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudentId(null)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <p className="text-[11px] font-semibold text-slate-500">Attempts</p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900">
                    {selectedStudent.attemptCount}
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50 p-3.5">
                  <p className="text-[11px] font-semibold text-blue-700">Total CBM</p>
                  <p className="mt-1 text-xl font-extrabold text-blue-700">
                    {selectedStudent.totalCbm > 0
                      ? `+${selectedStudent.totalCbm}`
                      : selectedStudent.totalCbm}
                  </p>
                </div>
                <div className="rounded-xl bg-rose-50 p-3.5">
                  <p className="text-[11px] font-semibold text-rose-700">C3 Misconceptions</p>
                  <p className="mt-1 text-xl font-extrabold text-rose-700">
                    {selectedStudent.misconceptions}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Recent Item Responses
                </h3>
                {selectedStudent.myResponses.length === 0 ? (
                  <p className="text-xs text-slate-500">No responses recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedStudent.myResponses.slice(0, 15).map((r) => {
                      const qMeta = QUADRANT_META[r.quadrant] || QUADRANT_META.gap;
                      return (
                        <div
                          key={r.id}
                          className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-slate-800">{r.item_label}</span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${qMeta.badgeClass}`}
                            >
                              {qMeta.label} · C{r.confidence_level} ({r.cbm_points} pts)
                            </span>
                          </div>
                          <p className="mt-1 text-slate-600">
                            <strong>Answer:</strong> {r.user_answer || '—'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}