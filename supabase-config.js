/**
 * Supabase Frontend Client Configuration
 * If you want direct frontend queries / real-time subscriptions,
 * load the Supabase JS CDN (<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>)
 * and fill in your SUPABASE_URL and SUPABASE_ANON_KEY.
 */

window.SUPABASE_CONFIG = {
  url: '', // e.g. 'https://your-project-id.supabase.co'
  anonKey: '' // e.g. 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
};

window.getSupabaseClient = function() {
  if (window.supabase && window.SUPABASE_CONFIG.url && window.SUPABASE_CONFIG.anonKey) {
    return window.supabase.createClient(window.SUPABASE_CONFIG.url, window.SUPABASE_CONFIG.anonKey);
  }
  return null;
};
