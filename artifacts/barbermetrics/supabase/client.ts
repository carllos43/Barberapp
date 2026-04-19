import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://sxxssscassqlwxuelhic.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN4eHNzc2Nhc3NxbHd4dWVsaGljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzOTA0ODIsImV4cCI6MjA5MTk2NjQ4Mn0._SUXlNTDdYG3E9DlqHadppWurDuC7OmXnlh8A9xEOMQ";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
  realtime: { params: { eventsPerSecond: 8 } },
});
