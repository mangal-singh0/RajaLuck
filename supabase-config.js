// ============================================================
// SUPABASE CONFIGURATION
// Apna Supabase Project URL aur Anon Key yahan paste karein
// (Supabase Dashboard -> Project Settings -> API)
// ============================================================
window.SUPABASE_CONFIG = {
  url: "https://mkkxkrmfdpllhvictlsp.supabase.co",
  anonKey: "sb_publishable_kzTZiGU6aKs5IGkhv8tTHQ_jiWzivUG"
};

// Initialize Supabase client if keys are provided
window.sbClient = null;
if (
  window.supabase &&
  window.SUPABASE_CONFIG.url &&
  window.SUPABASE_CONFIG.url !== "YOUR_SUPABASE_URL" &&
  window.SUPABASE_CONFIG.anonKey !== "YOUR_SUPABASE_ANON_KEY"
) {
  window.sbClient = window.supabase.createClient(
    window.SUPABASE_CONFIG.url,
    window.SUPABASE_CONFIG.anonKey
  );
}
