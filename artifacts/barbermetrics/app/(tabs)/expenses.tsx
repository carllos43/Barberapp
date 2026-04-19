import React, { useState } from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Button, Card, Field, Label, Screen, Title, Value } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useBarber } from "@/lib/BarberContext";
import { decimal, money, todayKey } from "@/utils/format";

export default function ExpensesScreen() {
  const colors = useColors();
  const barber = useBarber();
  const [fixedName, setFixedName] = useState("");
  const [fixedAmount, setFixedAmount] = useState("");
  const [recurring, setRecurring] = useState(true);
  const [varName, setVarName] = useState("");
  const [varAmount, setVarAmount] = useState("");
  const [category, setCategory] = useState("Geral");
  const metrics = barber.currentMetrics("month");

  function saveFixed() {
    if (!fixedName.trim()) return;
    barber.addFixedExpense({ name: fixedName, amount: decimal(fixedAmount), due_date: todayKey(), is_recurring: recurring });
    setFixedName(""); setFixedAmount("");
  }

  function saveVariable() {
    if (!varName.trim()) return;
    barber.addVariableExpense({ name: varName, amount: decimal(varAmount), date: todayKey(), category });
    setVarName(""); setVarAmount(""); setCategory("Geral");
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          <Card tone="gold"><Label>Total de despesas</Label><Value color={colors.warning}>{money(metrics.expenses)}</Value></Card>
          <Card tone="lime"><Label>Lucro real</Label><Value color={metrics.realProfit >= 0 ? colors.primary : colors.danger}>{money(metrics.realProfit)}</Value></Card>
        </View>

        <Card>
          <Title>Contas Fixas</Title>
          <Field label="Nome" value={fixedName} onChangeText={setFixedName} placeholder="Ex: aluguel, internet" />
          <Field label="Valor" value={fixedAmount} onChangeText={setFixedAmount} keyboardType="decimal-pad" placeholder="0,00" />
          <View style={styles.switchRow}><Text style={{ color: colors.foreground, fontWeight: "800" }}>Recorrente</Text><Switch value={recurring} onValueChange={setRecurring} trackColor={{ true: colors.primary, false: colors.muted }} /></View>
          <Button onPress={saveFixed}>Salvar conta fixa</Button>
        </Card>

        <Card>
          <Title>Despesas Variáveis</Title>
          <Field label="Nome" value={varName} onChangeText={setVarName} placeholder="Ex: lâmina, pomada" />
          <Field label="Categoria" value={category} onChangeText={setCategory} placeholder="Categoria" />
          <Field label="Valor" value={varAmount} onChangeText={setVarAmount} keyboardType="decimal-pad" placeholder="0,00" />
          <Button onPress={saveVariable}>Salvar despesa variável</Button>
        </Card>

        <Card>
          <Title>Extrato de despesas</Title>
          {[...barber.fixedExpenses.map((item) => ({ id: item.id, name: item.name, amount: item.amount, type: item.is_recurring ? "Fixa recorrente" : "Fixa" })), ...barber.variableExpenses.map((item) => ({ id: item.id, name: item.name, amount: item.amount, type: item.category }))].map((item) => (
            <View key={item.id} style={[styles.line, { borderBottomColor: colors.border }]}><View><Text style={{ color: colors.foreground, fontWeight: "900" }}>{item.name}</Text><Text style={{ color: colors.mutedForeground }}>{item.type}</Text></View><Text style={{ color: colors.warning, fontWeight: "900" }}>{money(item.amount)}</Text></View>
          ))}
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({ content: { gap: 14, paddingBottom: 20 }, grid: { flexDirection: "row", gap: 10 }, switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, line: { paddingVertical: 12, borderBottomWidth: 1, flexDirection: "row", justifyContent: "space-between", gap: 12 } });
