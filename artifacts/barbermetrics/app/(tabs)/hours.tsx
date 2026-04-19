import { BarChart3 } from "lucide-react-native";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Card, Label, Screen, Segmented, Title, Value } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useBarber } from "@/lib/BarberContext";
import type { Period } from "@/lib/types";
import { hoursLabel, money } from "@/utils/format";

const options = [
  { label: "Hoje", value: "today" as const },
  { label: "Semana", value: "week" as const },
  { label: "Mês", value: "month" as const },
];

export default function HoursScreen() {
  const [period, setPeriod] = useState<Period>("today");
  const colors = useColors();
  const barber = useBarber();
  const metrics = barber.currentMetrics(period);
  const max = Math.max(metrics.workedHours, metrics.pausedHours, 1);

  return (
    <Screen>
      <Segmented value={period} options={options} onChange={setPeriod} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          <Card tone="lime"><Label>Horas trabalhadas</Label><Value color={colors.primary}>{hoursLabel(metrics.workedHours)}</Value></Card>
          <Card tone="gold"><Label>Horas paradas</Label><Value color={colors.warning}>{hoursLabel(metrics.pausedHours)}</Value></Card>
          <Card><Label>Valor da hora real</Label><Value>{money(metrics.hourlyRate)}</Value></Card>
          <Card><Label>Total ganho</Label><Value>{money(metrics.revenue)}</Value></Card>
        </View>

        <Card>
          <View style={styles.chartHeader}><BarChart3 color={colors.primary} /><Title>Trabalhado × parado</Title></View>
          <View style={styles.barRow}><Text style={[styles.barLabel, { color: colors.mutedForeground }]}>Trabalhado</Text><View style={[styles.barTrack, { backgroundColor: colors.muted }]}><View style={[styles.barFill, { width: `${(metrics.workedHours / max) * 100}%`, backgroundColor: colors.primary }]} /></View></View>
          <View style={styles.barRow}><Text style={[styles.barLabel, { color: colors.mutedForeground }]}>Parado</Text><View style={[styles.barTrack, { backgroundColor: colors.muted }]}><View style={[styles.barFill, { width: `${(metrics.pausedHours / max) * 100}%`, backgroundColor: colors.warning }]} /></View></View>
        </Card>

        <Card tone="danger">
          <Label>Cálculo automático de dívidas</Label>
          <Title>Para quitar tudo e ficar tranquilo você precisa fazer mais {money(metrics.debtBalance)} (equivalente a {hoursLabel(metrics.extraHoursNeeded)} extras)</Title>
          <Text style={{ color: colors.mutedForeground }}>Soma contas fixas + variáveis pendentes e compara com o lucro real do período.</Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 14, paddingBottom: 20 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chartHeader: { flexDirection: "row", gap: 10, alignItems: "center" },
  barRow: { gap: 8 },
  barLabel: { fontSize: 12, fontWeight: "800" },
  barTrack: { height: 18, borderRadius: 99, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 99 },
});
