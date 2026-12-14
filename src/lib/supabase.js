import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('YOUR_PROJECT_ID') &&
    !supabaseAnonKey.includes('YOUR_SUPABASE')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Safely uploads an image or audio file to Supabase Storage bucket "media".
 */
export async function uploadMediaFile(file, folder = 'team', options = {}) {
  const { maxSizeMB = 2, allowedTypes = ['image/jpeg', 'image/png', 'image/webp'] } = options;

  if (!supabase) {
    return { url: null, error: 'Supabase is not configured yet.' };
  }

  if (!file) {
    return { url: null, error: 'No file selected.' };
  }

  if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
    return {
      url: null,
      error: `Unsupported file type (${file.type || 'unknown'}). Allowed: ${allowedTypes.join(', ')}`,
    };
  }

  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return { url: null, error: `File size exceeds the ${maxSizeMB}MB limit.` };
  }

  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const uniqueName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('media')
    .upload(uniqueName, file, { cacheControl: '3600', upsert: false });

  if (uploadError) {
    return { url: null, error: uploadError.message };
  }

  const { data } = supabase.storage.from('media').getPublicUrl(uniqueName);
  return { url: data?.publicUrl || null, error: null };
}