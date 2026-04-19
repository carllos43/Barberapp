export type ID = string;

export type Service = {
  id: ID;
  name: string;
  price: number;
  cost: number;
  duration_minutes: number;
  is_active: boolean;
};

export type AttendanceStatus = "completed" | "cancelled";

export type Attendance = {
  id: ID;
  created_at: string;
  start_time: string;
  end_time: string;
  service_id?: ID;
  custom_service_name?: string;
  value: number;
  profit: number;
  client_name?: string;
  status: AttendanceStatus;
  worked_minutes: number;
  paused_minutes: number;
  pause_reason?: string;
  synced?: boolean;
};

export type DailyGoal = {
  date: string;
  target_amount: number;
};

export type FixedExpense = {
  id: ID;
  name: string;
  amount: number;
  due_date: string;
  is_recurring: boolean;
  synced?: boolean;
};

export type VariableExpense = {
  id: ID;
  date: string;
  name: string;
  amount: number;
  category: string;
  synced?: boolean;
};

export type TimeRecord = {
  id: ID;
  date: string;
  worked_hours: number;
  paused_hours: number;
  hourly_rate: number;
  total_earnings: number;
  debt_balance: number;
  synced?: boolean;
};

export type TimerStatus = "idle" | "running" | "paused";

export type TimerState = {
  status: TimerStatus;
  startTime?: string;
  accumulatedWorkedSeconds: number;
  accumulatedPausedSeconds: number;
  lastStartedAt?: string;
  pauseStartedAt?: string;
  pauseReason?: string;
};

export type Settings = {
  defaultDailyGoal: number;
  minimumHourlyRate: number;
  biometricEnabled: boolean;
  pin: string;
  theme: "dark";
};

export type Period = "today" | "week" | "month";

export type Metrics = {
  revenue: number;
  profit: number;
  fixedExpenses: number;
  variableExpenses: number;
  expenses: number;
  realProfit: number;
  workedHours: number;
  pausedHours: number;
  hourlyRate: number;
  debtBalance: number;
  extraHoursNeeded: number;
};
