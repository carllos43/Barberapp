import * as Haptics from "expo-haptics";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Alert, Platform } from "react-native";
import { clearTimerNotification, showTimerNotification } from "@/lib/notifications";
import type { Attendance, FixedExpense, Metrics, Period, Service, Settings, TimeRecord, VariableExpense } from "@/lib/types";
import { defaultState, loadState, saveState, type BarberState } from "@/offline/storage";
import { subscribeRealtime, syncToSupabase } from "@/offline/sync";
import { makeId, todayKey } from "@/utils/format";
import { calculateMetrics } from "@/utils/metrics";

type FinishPayload = { serviceId?: string; customServiceName?: string; value: number; clientName?: string };

type BarberContextValue = BarberState & {
  hydrated: boolean;
  workedSeconds: number;
  pausedSeconds: number;
  currentMetrics: (period: Period) => Metrics;
  startTimer: () => void;
  pauseTimer: (reason: string) => void;
  resumeTimer: () => void;
  finishAttendance: (payload: FinishPayload) => void;
  resetTimer: () => void;
  addService: (service: Omit<Service, "id" | "is_active">) => void;
  addFixedExpense: (expense: Omit<FixedExpense, "id">) => void;
  addVariableExpense: (expense: Omit<VariableExpense, "id">) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  manualBackup: () => Promise<void>;
};

const BarberContext = createContext<BarberContextValue | null>(null);

function calculateLiveTimer(state: BarberState, now: number) {
  const timer = state.timer;
  let worked = timer.accumulatedWorkedSeconds;
  let paused = timer.accumulatedPausedSeconds;
  if (timer.status === "running" && timer.lastStartedAt) worked += Math.floor((now - new Date(timer.lastStartedAt).getTime()) / 1000);
  if (timer.status === "paused" && timer.pauseStartedAt) paused += Math.floor((now - new Date(timer.pauseStartedAt).getTime()) / 1000);
  return { workedSeconds: Math.max(0, worked), pausedSeconds: Math.max(0, paused) };
}

export function BarberProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BarberState>(defaultState);
  const [hydrated, setHydrated] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    loadState().then((loaded) => {
      setState(loaded);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveState(state);
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    return subscribeRealtime(() => {
      syncToSupabase(state);
    });
  }, [hydrated, state]);

  const live = calculateLiveTimer(state, now);

  useEffect(() => {
    if (!hydrated) return;
    if (state.timer.status === "idle") {
      clearTimerNotification();
      return;
    }
    showTimerNotification(live.workedSeconds, live.pausedSeconds, state.timer.status === "paused");
  }, [state.timer.status, hydrated]);

  const startTimer = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const iso = new Date().toISOString();
    setState((prev) => ({ ...prev, timer: { status: "running", startTime: iso, lastStartedAt: iso, accumulatedWorkedSeconds: 0, accumulatedPausedSeconds: 0 } }));
  }, []);

  const pauseTimer = useCallback((reason: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setState((prev) => {
      const liveNow = calculateLiveTimer(prev, Date.now());
      return { ...prev, timer: { ...prev.timer, status: "paused", accumulatedWorkedSeconds: liveNow.workedSeconds, accumulatedPausedSeconds: liveNow.pausedSeconds, lastStartedAt: undefined, pauseStartedAt: new Date().toISOString(), pauseReason: reason } };
    });
  }, []);

  const resumeTimer = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setState((prev) => {
      const liveNow = calculateLiveTimer(prev, Date.now());
      return { ...prev, timer: { ...prev.timer, status: "running", accumulatedWorkedSeconds: liveNow.workedSeconds, accumulatedPausedSeconds: liveNow.pausedSeconds, lastStartedAt: new Date().toISOString(), pauseStartedAt: undefined } };
    });
  }, []);

  const resetTimer = useCallback(() => {
    setState((prev) => ({ ...prev, timer: defaultState.timer }));
  }, []);

  const finishAttendance = useCallback((payload: FinishPayload) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setState((prev) => {
      const liveNow = calculateLiveTimer(prev, Date.now());
      const service = prev.services.find((item) => item.id === payload.serviceId);
      const value = payload.value || service?.price || 0;
      const cost = service?.cost ?? 0;
      const attendance: Attendance = {
        id: makeId("att"),
        created_at: new Date().toISOString(),
        start_time: prev.timer.startTime || new Date().toISOString(),
        end_time: new Date().toISOString(),
        service_id: service?.id,
        custom_service_name: payload.customServiceName || service?.name || "Outro serviço",
        value,
        profit: Math.max(0, value - cost),
        client_name: payload.clientName?.trim() || undefined,
        status: "completed",
        worked_minutes: Math.round(liveNow.workedSeconds / 60),
        paused_minutes: Math.round(liveNow.pausedSeconds / 60),
        pause_reason: prev.timer.pauseReason,
        synced: false,
      };
      const dayAttendances = [...prev.attendances, attendance].filter((item) => item.created_at.slice(0, 10) === todayKey());
      const totalEarnings = dayAttendances.reduce((sum, item) => sum + item.profit, 0);
      const workedHours = dayAttendances.reduce((sum, item) => sum + item.worked_minutes / 60, 0);
      const pausedHours = dayAttendances.reduce((sum, item) => sum + item.paused_minutes / 60, 0);
      const dailyExpenses = prev.fixedExpenses.reduce((sum, item) => sum + item.amount, 0) + prev.variableExpenses.filter((item) => item.date === todayKey()).reduce((sum, item) => sum + item.amount, 0);
      const record: TimeRecord = { id: makeId("time"), date: todayKey(), worked_hours: workedHours, paused_hours: pausedHours, hourly_rate: workedHours ? totalEarnings / workedHours : 0, total_earnings: totalEarnings, debt_balance: Math.max(0, dailyExpenses - totalEarnings), synced: false };
      return { ...prev, attendances: [attendance, ...prev.attendances], timeRecords: [record, ...prev.timeRecords], timer: defaultState.timer };
    });
  }, []);

  const addService = useCallback((service: Omit<Service, "id" | "is_active">) => {
    setState((prev) => ({ ...prev, services: [{ ...service, id: makeId("srv"), is_active: true }, ...prev.services] }));
  }, []);

  const addFixedExpense = useCallback((expense: Omit<FixedExpense, "id">) => {
    setState((prev) => ({ ...prev, fixedExpenses: [{ ...expense, id: makeId("fix"), synced: false }, ...prev.fixedExpenses] }));
  }, []);

  const addVariableExpense = useCallback((expense: Omit<VariableExpense, "id">) => {
    setState((prev) => ({ ...prev, variableExpenses: [{ ...expense, id: makeId("var"), synced: false }, ...prev.variableExpenses] }));
  }, []);

  const updateSettings = useCallback((settings: Partial<Settings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...settings, theme: "dark" } }));
  }, []);

  const manualBackup = useCallback(async () => {
    const result = await syncToSupabase(state);
    if (result.ok) {
      setState((prev) => ({ ...prev, lastSyncAt: new Date().toISOString() }));
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Backup concluído", "Seus dados locais foram sincronizados com o Supabase.");
    } else {
      Alert.alert("Backup pendente", "Sem internet agora. O app continua funcionando offline e você pode tentar de novo depois.");
    }
  }, [state]);

  const currentMetrics = useCallback((period: Period) => calculateMetrics({ attendances: state.attendances, fixedExpenses: state.fixedExpenses, variableExpenses: state.variableExpenses, settings: state.settings, period }), [state.attendances, state.fixedExpenses, state.variableExpenses, state.settings]);

  const value = useMemo<BarberContextValue>(() => ({ ...state, hydrated, workedSeconds: live.workedSeconds, pausedSeconds: live.pausedSeconds, currentMetrics, startTimer, pauseTimer, resumeTimer, finishAttendance, resetTimer, addService, addFixedExpense, addVariableExpense, updateSettings, manualBackup }), [state, hydrated, live.workedSeconds, live.pausedSeconds, currentMetrics, startTimer, pauseTimer, resumeTimer, finishAttendance, resetTimer, addService, addFixedExpense, addVariableExpense, updateSettings, manualBackup]);

  return <BarberContext.Provider value={value}>{children}</BarberContext.Provider>;
}

export function useBarber() {
  const context = useContext(BarberContext);
  if (!context) throw new Error("useBarber must be used inside BarberProvider");
  return context;
}
