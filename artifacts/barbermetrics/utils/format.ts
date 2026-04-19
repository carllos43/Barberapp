import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export function makeId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function todayKey(date = new Date()) {
  return format(date, "yyyy-MM-dd");
}

export function money(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number.isFinite(value) ? value : 0);
}

export function decimal(value: string) {
  const normalized = value.replace(/[^0-9,.]/g, "").replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function duration(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  const h = Math.floor(safe / 3600).toString().padStart(2, "0");
  const m = Math.floor((safe % 3600) / 60).toString().padStart(2, "0");
  const s = Math.floor(safe % 60).toString().padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export function hoursLabel(hours: number) {
  return `${hours.toFixed(1).replace(".", ",")}h`;
}

export function prettyDate(iso: string) {
  return format(parseISO(iso), "dd MMM", { locale: ptBR });
}
