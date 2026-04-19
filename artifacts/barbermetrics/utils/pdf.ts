import * as Print from "expo-print";
import type { Attendance, FixedExpense, Metrics, VariableExpense } from "@/lib/types";
import { hoursLabel, money, prettyDate } from "@/utils/format";

export async function generateReportPdf(args: { metrics: Metrics; attendances: Attendance[]; fixedExpenses: FixedExpense[]; variableExpenses: VariableExpense[] }) {
  const rows = args.attendances.slice(0, 20).map((item) => `<tr><td>${prettyDate(item.created_at)}</td><td>${item.client_name || "Cliente avulso"}</td><td>${money(item.value)}</td><td>${item.worked_minutes} min</td></tr>`).join("");
  const fixed = args.fixedExpenses.map((item) => `<li>${item.name}: ${money(item.amount)}</li>`).join("");
  const variable = args.variableExpenses.map((item) => `<li>${item.name}: ${money(item.amount)}</li>`).join("");
  const html = `
    <html><body style="font-family: -apple-system, Arial; padding: 32px; color: #111;">
      <h1 style="color:#365314;">Relatório Pessoal — Ge BarberMetrics</h1>
      <p>Resumo A4 gerado pelo app pessoal do barbeiro.</p>
      <section style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <div><strong>Faturamento</strong><br>${money(args.metrics.revenue)}</div>
        <div><strong>Lucro real</strong><br>${money(args.metrics.realProfit)}</div>
        <div><strong>Horas trabalhadas</strong><br>${hoursLabel(args.metrics.workedHours)}</div>
        <div><strong>Horas paradas</strong><br>${hoursLabel(args.metrics.pausedHours)}</div>
        <div><strong>Valor da hora</strong><br>${money(args.metrics.hourlyRate)}</div>
        <div><strong>Falta quitar</strong><br>${money(args.metrics.debtBalance)} (${hoursLabel(args.metrics.extraHoursNeeded)} extras)</div>
      </section>
      <h2>Contas fixas</h2><ul>${fixed || "<li>Nenhuma conta fixa.</li>"}</ul>
      <h2>Despesas variáveis</h2><ul>${variable || "<li>Nenhuma despesa variável.</li>"}</ul>
      <h2>Extrato</h2><table width="100%" cellspacing="0" cellpadding="8" border="1"><tr><th>Data</th><th>Cliente</th><th>Valor</th><th>Tempo</th></tr>${rows}</table>
    </body></html>`;
  return Print.printToFileAsync({ html, base64: false });
}
