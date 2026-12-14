import { useEffect, useState } from 'react';
import { BookOpen, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const FALLBACK_TEAM = [
  {
    id: 'local-1',
    name: 'Team Member 1 (Editable in Admin)',
    role_title: 'Project Lead & Curriculum Designer',
    nim_or_info: 'English Education Department',
    bio: 'Add or edit unlimited team members and photos directly from the Admin Panel once Supabase is connected.',
    photo_url: '',
  },
];

export default function AboutPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadTeam() {
      if (!isSupabaseConfigured || !supabase) {
        setMembers(FALLBACK_TEAM);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true });

      if (!active) return;

      if (error || !data || data.length === 0) {
        setMembers(FALLBACK_TEAM);
      } else {
        setMembers(data);
      }
      setLoading(false);
    }

    loadTeam();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      {/* Intro Banner */}
      <section className="card-surface overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-10 text-white sm:px-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <GraduationCap className="h-4 w-4" />
            About ListenUp!
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Designed for Meaningful, Calibrated English Learning
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-blue-100 sm:text-base">
            ListenUp! combines Listening, Reading, and Speaking practice with{' '}
            <strong>Confidence-Based Marking (CBM)</strong>—empowering students to build genuine
            language competence while giving educators clear diagnostic visibility into learning
            gaps and misconceptions.
          </p>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-3 sm:p-8">
          <div className="rounded-2xl bg-slate-50 p-5">
            <BookOpen className="h-6 w-6 text-blue-600" />
            <h2 className="mt-3 text-base font-bold text-slate-900">CEFR-Aligned Bank</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Exercises span Beginner (A1–A2), Intermediate (B1–B2), and Advanced (C1) so learners
              grow step by step.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-5">
            <ShieldCheck className="h-6 w-6 text-blue-600" />
            <h2 className="mt-3 text-base font-bold text-slate-900">Gardner-Medwin CBM</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Rewards honest self-assessment, uncovers overconfident misconceptions, and encourages
              underconfident learners.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-5">
            <Users className="h-6 w-6 text-blue-600" />
            <h2 className="mt-3 text-base font-bold text-slate-900">Built for Classrooms</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Lecturers and admins can manage questions, inspect item-level misconception rates, and
              export CSV reports anytime.
            </p>
          </div>
        </div>
      </section>

      {/* Dynamic Team Members Section */}
      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Our Team</p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
              The People Behind ListenUp!
            </h2>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {members.length} {members.length === 1 ? 'Member' : 'Members'}
          </span>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card-surface h-64 animate-pulse p-6">
                <div className="mx-auto h-20 w-20 rounded-full bg-slate-200" />
                <div className="mx-auto mt-4 h-4 w-2/3 rounded bg-slate-200" />
                <div className="mx-auto mt-2 h-3 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => {
              const initials = (member.name || 'M')
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((s) => s[0].toUpperCase())
                .join('');

              return (
                <div
                  key={member.id}
                  className="card-surface flex flex-col items-center p-6 text-center transition hover:border-blue-200 hover:shadow-md"
                >
                  {member.photo_url ? (
                    <img
                      src={member.photo_url}
                      alt={member.name}
                      className="h-24 w-24 rounded-full border-4 border-blue-50 object-cover shadow-sm"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-blue-50 bg-gradient-to-br from-blue-500 to-blue-700 text-2xl font-extrabold text-white shadow-sm">
                      {initials}
                    </div>
                  )}

                  <h3 className="mt-4 text-lg font-bold text-slate-900">{member.name}</h3>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wider text-blue-600">
                    {member.role_title}
                  </p>
                  {member.nim_or_info && (
                    <p className="mt-1 text-xs font-medium text-slate-500">{member.nim_or_info}</p>
                  )}
                  {member.bio && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{member.bio}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}