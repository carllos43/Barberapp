import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as TaskManager from "expo-task-manager";
import { duration } from "@/utils/format";

const TASK_NAME = "BARBERMETRICS_TIMER_BACKGROUND";

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
});

if (!TaskManager.isTaskDefined(TASK_NAME)) {
  TaskManager.defineTask(TASK_NAME, async () => {
    return undefined;
  });
}

export async function registerTimerBackgroundTask() {
  if (Platform.OS === "web") return;
  try {
    await Notifications.requestPermissionsAsync();
  } catch {
    // Background task/notification permissions can be denied without blocking offline timer persistence.
  }
}

export async function showTimerNotification(workedSeconds: number, pausedSeconds: number, paused: boolean) {
  if (Platform.OS === "web") return;
  try {
    await Notifications.dismissAllNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: paused ? "BarberMetrics pausado" : "BarberMetrics rodando",
        body: `Trabalhado ${duration(workedSeconds)} • Parado ${duration(pausedSeconds)}`,
        sticky: true,
        data: { action: "timer" },
      },
      trigger: null,
    });
  } catch {
    // A tela calcula por timestamps; a notificação é uma camada extra nativa.
  }
}

export async function clearTimerNotification() {
  if (Platform.OS === "web") return;
  try {
    await Notifications.dismissAllNotificationsAsync();
  } catch {}
}
