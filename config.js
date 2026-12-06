// Supabase Edge Function Endpoint (JWT verification disabled)
const CONFIG = {
  HELPER_URL: "https://jovvxeadxzqlyuugcvgi.supabase.co/functions/v1/live-data",
  // Open-Meteo updates every 15 minutes (900,000 ms)
  REFRESH_INTERVAL_MS: 900000,
};
