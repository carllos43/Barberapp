import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import * as SQLite from "expo-sqlite";
import type { Attendance, DailyGoal, FixedExpense, Service, Settings, TimeRecord, TimerState, VariableExpense } from "@/lib/types";

export type BarberState = {
  services: Service[];
  attendances: Attendance[];
  dailyGoals: DailyGoal[];
  fixedExpenses: FixedExpense[];
  variableExpenses: VariableExpense[];
  timeRecords: TimeRecord[];
  timer: TimerState;
  settings: Settings;
  lastSyncAt?: string;
};

const KEY = "barbermetrics_state_v1";

export const defaultState: BarberState = {
  services: [
    { id: "srv_corte", name: "Corte", price: 40, cost: 4, duration_minutes: 35, is_active: true },
    { id: "srv_barba", name: "Barba", price: 25, cost: 3, duration_minutes: 20, is_active: true },
    { id: "srv_combo", name: "Corte + Barba", price: 60, cost: 7, duration_minutes: 55, is_active: true },
  ],
  attendances: [],
  dailyGoals: [],
  fixedExpenses: [
    { id: "fix_aluguel", name: "Aluguel da cadeira", amount: 350, due_date: new Date().toISOString().slice(0, 10), is_recurring: true },
  ],
  variableExpenses: [],
  timeRecords: [],
  timer: { status: "idle", accumulatedWorkedSeconds: 0, accumulatedPausedSeconds: 0 },
  settings: { defaultDailyGoal: 250, minimumHourlyRate: 45, biometricEnabled: false, pin: "1234", theme: "dark" },
};

async function mirrorSQLite(state: BarberState) {
  if (Platform.OS === "web") return;
  try {
    const db = await SQLite.openDatabaseAsync("barbermetrics.db");
    await db.execAsync("create table if not exists app_state (id text primary key not null, payload text not null, updated_at text not null)");
    await db.runAsync("insert or replace into app_state (id, payload, updated_at) values (?, ?, ?)", KEY, JSON.stringify(state), new Date().toISOString());
  } catch {
    // Offline first: AsyncStorage remains the source of truth if SQLite is unavailable on a device build.
  }
}

export async function loadState(): Promise<BarberState> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return defaultState;
  try {
    return { ...defaultState, ...JSON.parse(raw) } as BarberState;
  } catch {
    return defaultState;
  }
}

export async function saveState(state: BarberState) {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
  await mirrorSQLite(state);
}
