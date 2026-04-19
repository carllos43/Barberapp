import { supabase } from "@/supabase/client";
import type { BarberState } from "@/offline/storage";

export function onlineNow() {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine !== false;
}

export async function syncToSupabase(state: BarberState) {
  if (!onlineNow()) return { ok: false, reason: "offline" } as const;
  try {
    await supabase.from("services").upsert(state.services);
    await supabase.from("attendances").upsert(state.attendances.map(({ synced, ...row }) => row));
    await supabase.from("daily_goals").upsert(state.dailyGoals);
    await supabase.from("fixed_expenses").upsert(state.fixedExpenses.map(({ synced, ...row }) => row));
    await supabase.from("variable_expenses").upsert(state.variableExpenses.map(({ synced, ...row }) => row));
    await supabase.from("time_records").upsert(state.timeRecords.map(({ synced, ...row }) => row));
    return { ok: true } as const;
  } catch (error) {
    return { ok: false, reason: String(error) } as const;
  }
}

export function subscribeRealtime(onRemoteChange: () => void) {
  const channel = supabase
    .channel("barbermetrics-realtime")
    .on("postgres_changes", { event: "*", schema: "public", table: "attendances" }, onRemoteChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "fixed_expenses" }, onRemoteChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "variable_expenses" }, onRemoteChange)
    .subscribe();
  return () => void supabase.removeChannel(channel);
}
