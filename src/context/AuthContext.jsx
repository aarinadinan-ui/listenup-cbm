import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const AuthContext = createContext(null);

const GUEST_STORAGE_KEY = 'listenup_guest_mode';
const GUEST_ATTEMPTS_KEY = 'listenup_guest_attempts';
const GUEST_RESPONSES_KEY = 'listenup_guest_responses';

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isGuest, setIsGuest] = useState(() => sessionStorage.getItem(GUEST_STORAGE_KEY) === 'true');
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (authUser) => {
    if (!supabase || !authUser) {
      setProfile(null);
      return null;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, student_id_number, avatar_url, role, created_at')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching profile:', error.message);
      const fallbackProfile = {
        id: authUser.id,
        email: authUser.email || '',
        full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Student',
        student_id_number: authUser.user_metadata?.student_id_number || '',
        avatar_url: '',
        role: 'student',
      };
      setProfile(fallbackProfile);
      return fallbackProfile;
    }

    if (data) {
      setProfile(data);
      return data;
    }

    // Fallback if trigger hasn't settled yet
    const fallbackProfile = {
      id: authUser.id,
      email: authUser.email || '',
      full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Student',
      student_id_number: authUser.user_metadata?.student_id_number || '',
      avatar_url: '',
      role: 'student',
    };
    setProfile(fallbackProfile);
    return fallbackProfile;
  }, []);

  useEffect(() => {
    let mounted = true;

    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return () => {
        mounted = false;
      };
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const sessionUser = data?.session?.user || null;
      setUser(sessionUser);
      if (sessionUser) {
        sessionStorage.removeItem(GUEST_STORAGE_KEY);
        setIsGuest(false);
        await loadProfile(sessionUser);
      }
      if (mounted) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const sessionUser = session?.user || null;
      setUser(sessionUser);

      if (sessionUser) {
        sessionStorage.removeItem(GUEST_STORAGE_KEY);
        setIsGuest(false);
        // Defer profile query slightly to avoid auth lock contention
        setTimeout(() => {
          if (mounted) loadProfile(sessionUser);
        }, 0);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = async (email, password) => {
    if (!supabase) {
      return { error: { message: 'Supabase is not configured. Check your .env file.' } };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (!error && data?.user) {
      sessionStorage.removeItem(GUEST_STORAGE_KEY);
      setIsGuest(false);
      const loaded = await loadProfile(data.user);
      return { data, profile: loaded, error: null };
    }
    return { data, profile: null, error };
  };

  const signUp = async ({ email, password, fullName, studentIdNumber = '' }) => {
    if (!supabase) {
      return { error: { message: 'Supabase is not configured. Check your .env file.' } };
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          student_id_number: studentIdNumber.trim(),
        },
      },
    });
    if (!error && data?.user && data?.session) {
      sessionStorage.removeItem(GUEST_STORAGE_KEY);
      setIsGuest(false);
      await loadProfile(data.user);
    }
    return { data, error };
  };

  const signOut = async () => {
    sessionStorage.removeItem(GUEST_STORAGE_KEY);
    setIsGuest(false);
    if (supabase && user) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
  };

  const enterGuestMode = () => {
    sessionStorage.setItem(GUEST_STORAGE_KEY, 'true');
    setIsGuest(true);
  };

  const refreshProfile = async () => {
    if (user) {
      return loadProfile(user);
    }
    return null;
  };

  /**
   * Saves a completed test attempt + granular CBM item responses.
   * Authenticated users save to Supabase; Guests save locally in browser storage.
   */
  const saveTestResult = async ({
    exercise,
    summary,
    items,
    assessmentMode = 'auto',
    replayCount = 0,
  }) => {
    const nowIso = new Date().toISOString();

    const attemptPayload = {
      exercise_id: exercise.id || null,
      exercise_title: exercise.title,
      skill: exercise.skill,
      level: exercise.level,
      accuracy_pct: summary.accuracyPct,
      cbm_score: summary.cbmScore,
      cbm_max_score: summary.cbmMaxScore,
      avg_confidence: summary.avgConfidence,
      calibration_bias: summary.calibrationBias,
      calibration_status: summary.calibrationStatus,
      mastery_count: summary.counts.mastery,
      underconfident_count: summary.counts.underconfident,
      gap_count: summary.counts.gap,
      misconception_count: summary.counts.misconception,
      assessment_mode: assessmentMode,
      replay_count: replayCount,
    };

    if (user && supabase) {
      const { data: insertedAttempt, error: attemptError } = await supabase
        .from('test_attempts')
        .insert({ ...attemptPayload, user_id: user.id })
        .select('id, created_at')
        .single();

      if (attemptError) {
        console.error('Failed saving attempt:', attemptError.message);
        return { savedToCloud: false, error: attemptError.message };
      }

      const itemRows = items.map((item) => ({
        attempt_id: insertedAttempt.id,
        user_id: user.id,
        exercise_id: exercise.id || null,
        exercise_title: exercise.title,
        skill: exercise.skill,
        level: exercise.level,
        item_key: item.item_key,
        item_label: item.item_label,
        user_answer: item.user_answer || '',
        expected_answer: item.expected_answer || '',
        is_correct: Boolean(item.is_correct),
        accuracy_pct: item.accuracy_pct ?? (item.is_correct ? 100 : 0),
        confidence_level: item.confidence_level,
        cbm_points: item.cbm_points,
        quadrant: item.quadrant,
      }));

      if (itemRows.length > 0) {
        const { error: itemsError } = await supabase.from('item_responses').insert(itemRows);
        if (itemsError) {
          console.error('Failed saving item responses:', itemsError.message);
          return { savedToCloud: true, error: itemsError.message };
        }
      }

      return { savedToCloud: true, error: null };
    }

    // Guest fallback (localStorage)
    const localAttemptId = `guest-${Date.now()}`;
    const existingAttempts = readJsonStorage(GUEST_ATTEMPTS_KEY, []);
    existingAttempts.unshift({
      id: localAttemptId,
      ...attemptPayload,
      created_at: nowIso,
    });
    localStorage.setItem(GUEST_ATTEMPTS_KEY, JSON.stringify(existingAttempts.slice(0, 100)));

    const existingResponses = readJsonStorage(GUEST_RESPONSES_KEY, []);
    const newResponses = items.map((item, idx) => ({
      id: `${localAttemptId}-${idx}`,
      attempt_id: localAttemptId,
      exercise_id: exercise.id || null,
      exercise_title: exercise.title,
      skill: exercise.skill,
      level: exercise.level,
      ...item,
      created_at: nowIso,
    }));
    localStorage.setItem(
      GUEST_RESPONSES_KEY,
      JSON.stringify([...newResponses, ...existingResponses].slice(0, 300))
    );

    return { savedToCloud: false, error: null };
  };

  /**
   * Loads the current learner's attempts & granular CBM responses.
   */
  const fetchMyProgress = useCallback(async () => {
    if (user && supabase) {
      const [attemptsRes, responsesRes] = await Promise.all([
        supabase
          .from('test_attempts')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('item_responses')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(200),
      ]);

      return {
        attempts: attemptsRes.data || [],
        responses: responsesRes.data || [],
        error: attemptsRes.error?.message || responsesRes.error?.message || null,
      };
    }

    return {
      attempts: readJsonStorage(GUEST_ATTEMPTS_KEY, []),
      responses: readJsonStorage(GUEST_RESPONSES_KEY, []),
      error: null,
    };
  }, [user]);

  const value = {
    user,
    profile,
    isGuest,
    loading,
    isAuthenticated: Boolean(user || isGuest),
    isAdmin: Boolean(user && profile?.role === 'admin'),
    signIn,
    signUp,
    signOut,
    enterGuestMode,
    refreshProfile,
    saveTestResult,
    fetchMyProgress,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}