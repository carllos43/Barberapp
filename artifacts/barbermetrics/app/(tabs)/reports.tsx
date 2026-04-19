import { FileText } from "lucide-react-native";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Card, Label, Screen, Segmented, Title, Value } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useBarber } from "@/lib/BarberContext";
import type { Period } from "@/lib/types";
import { hoursLabel, money, prettyDate } from "@/utils/format";
import { generateReportPdf } from "@/utils/pdf";

const options = [
  { label: "Hoje", value: "today" as const },
  { label: "Semana", value: "week" as const },
  { label: "Mês", value: "month" as const },
];

export default function ReportsScreen() {
  const colors = useColors();
  const barber = useBarber();
  const [period, setPeriod] = useState<Period>("today");
  const metrics = barber.currentMetrics(period);

  async function makePdf() {
    const file = await generateReportPdf({ metrics, attendances: barber.attendances, fixedExpenses: barber.fixedExpenses, variableExpenses: barber.variableExpenses });
    Alert.alert("PDF gerado", file.uri);
  }

  return (
    <Screen>
      <Segmented value={period} options={options} onChange={setPeriod} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card tone="lime">
          <View style={styles.header}><FileText color={colors.primary} /><Title>Resumo financeiro</Title></View>
          <View style={styles.grid}>
            <View><Label>Faturamento</Label><Value>{money(metrics.revenue)}</Value></View>
            <View><Label>Lucro real</Label><Value color={metrics.realProfit >= 0 ? colors.primary : colors.danger}>{money(metrics.realProfit)}</Value></View>
          </View>
        </Card>

        <Card>
          <Title>Resumo de horas</Title>
          <View style={styles.grid}>
            <View><Label>Trabalhadas</Label><Value color={colors.primary}>{hoursLabel(metrics.workedHours)}</Value></View>
            <View><Label>Paradas</Label><Value color={colors.warning}>{hoursLabel(metrics.pausedHours)}</Value></View>
          </View>
          <Text style={{ color: colors.mutedForeground }}>Valor da hora: {money(metrics.hourlyRate)}</Text>
        </Card>

        <Card>
          <Title>Gráficos</Title>
          {[
            ["Faturamento", metrics.revenue, colors.primary],
            ["Despesas", metrics.expenses, colors.warning],
            ["Lucro real", Math.max(0, metrics.realProfit), colors.foreground],
          ].map(([label, amount, color]) => {
            const width = Math.max(6, (Number(amount) / Math.max(metrics.revenue, metrics.expenses, 1)) * 100);
            return <View key={String(label)} style={{ gap: 6 }}><Text style={{ color: colors.mutedForeground, fontWeight: "800" }}>{String(label)} — {money(Number(amount))}</Text><View style={[styles.track, { backgroundColor: colors.muted }]}><View style={[styles.fill, { width: `${width}%`, backgroundColor: String(color) }]} /></View></View>;
          })}
        </Card>

        <Card>
          <Title>Extrato bancário</Title>
          {barber.attendances.length === 0 ? <Text style={{ color: colors.mutedForeground }}>Nenhum atendimento salvo ainda.</Text> : null}
          {barber.attendances.slice(0, 30).map((item) => (
            <View key={item.id} style={[styles.line, { borderBottomColor: colors.border }]}>
              <View><Text style={{ color: colors.foreground, fontWeight: "900" }}>{item.custom_service_name || "Atendimento"}</Text><Text style={{ color: colors.mutedForeground }}>{prettyDate(item.created_at)} • {item.client_name || "Cliente avulso"}</Text></View>
              <Text style={{ color: colors.primary, fontWeight: "900" }}>{money(item.value)}</Text>
            </View>
          ))}
        </Card>

        <Card tone="gold">
          <Label>Quanto falta pra quitar e ficar tranquilo</Label>
          <Title>{money(metrics.debtBalance)} — {hoursLabel(metrics.extraHoursNeeded)} extras</Title>
        </Card>

        <Button testID="generate-pdf" onPress={makePdf}>Gerar PDF A4</Button>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({ content: { gap: 14, paddingBottom: 20 }, header: { flexDirection: "row", alignItems: "center", gap: 10 }, grid: { flexDirection: "row", justifyContent: "space-between", gap: 12 }, track: { height: 16, borderRadius: 99, overflow: "hidden" }, fill: { height: "100%", borderRadius: 99 }, line: { paddingVertical: 12, borderBottomWidth: 1, flexDirection: "row", justifyContent: "space-between", gap: 12 } });
