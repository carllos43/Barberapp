import { endOfMonth, endOfWeek, isWithinInterval, parseISO, startOfDay, startOfMonth, startOfWeek } from "date-fns";
import type { Attendance, FixedExpense, Metrics, Period, Settings, VariableExpense } from "@/lib/types";

function intervalFor(period: Period) {
  const now = new Date();
  if (period === "today") return { start: startOfDay(now), end: now };
  if (period === "week") return { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
  return { start: startOfMonth(now), end: endOfMonth(now) };
}

function inPeriod(iso: string, period: Period) {
  const interval = intervalFor(period);
  return isWithinInterval(parseISO(iso), interval);
}

export function calculateMetrics(args: { attendances: Attendance[]; fixedExpenses: FixedExpense[]; variableExpenses: VariableExpense[]; settings: Settings; period: Period }): Metrics {
  const attendance = args.attendances.filter((item) => inPeriod(item.created_at, args.period) && item.status === "completed");
  const variables = args.variableExpenses.filter((item) => inPeriod(item.date, args.period));
  const fixed = args.fixedExpenses.filter((item) => item.is_recurring || inPeriod(item.due_date, args.period));
  const revenue = attendance.reduce((sum, item) => sum + item.value, 0);
  const profit = attendance.reduce((sum, item) => sum + item.profit, 0);
  const fixedExpenses = fixed.reduce((sum, item) => sum + item.amount, 0);
  const variableExpenses = variables.reduce((sum, item) => sum + item.amount, 0);
  const workedHours = attendance.reduce((sum, item) => sum + item.worked_minutes / 60, 0);
  const pausedHours = attendance.reduce((sum, item) => sum + item.paused_minutes / 60, 0);
  const expenses = fixedExpenses + variableExpenses;
  const realProfit = profit - expenses;
  const hourlyRate = workedHours > 0 ? realProfit / workedHours : 0;
  const debtBalance = Math.max(0, expenses - profit);
  const baseRate = Math.max(args.settings.minimumHourlyRate, hourlyRate, 1);
  return { revenue, profit, fixedExpenses, variableExpenses, expenses, realProfit, workedHours, pausedHours, hourlyRate, debtBalance, extraHoursNeeded: debtBalance / baseRate };
}
