import * as LocalAuthentication from "expo-local-authentication";
import { ShieldCheck } from "lucide-react-native";
import React, { useState } from "react";
import { Alert, Platform, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Button, Card, Field, Label, Screen, Title } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useBarber } from "@/lib/BarberContext";
import { decimal } from "@/utils/format";

export default function SettingsScreen() {
  const colors = useColors();
  const barber = useBarber();
  const [goal, setGoal] = useState(String(barber.settings.defaultDailyGoal));
  const [rate, setRate] = useState(String(barber.settings.minimumHourlyRate));
  const [pin, setPin] = useState(barber.settings.pin);

  async function toggleBiometric(value: boolean) {
    if (Platform.OS !== "web" && value) {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        Alert.alert("Biometria indisponível", "Este aparelho não informou suporte a Face ID/biometria.");
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({ promptMessage: "Ativar Face ID no BarberMetrics" });
      if (!result.success) return;
    }
    barber.updateSettings({ biometricEnabled: value });
  }

  function saveSettings() {
    barber.updateSettings({ defaultDailyGoal: decimal(goal), minimumHourlyRate: decimal(rate), pin: pin.slice(0, 4).padEnd(4, "0") });
    Alert.alert("Configurações salvas", "Seu app permanece em tema escuro premium.");
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card tone="lime">
          <View style={styles.header}><ShieldCheck color={colors.primary} /><Title>BarberMetrics pessoal</Title></View>
          <Text style={{ color: colors.mutedForeground }}>Acesso pensado para um único barbeiro: rápido, local primeiro e com backup manual.</Text>
        </Card>

        <Card>
          <Title>Metas e segurança</Title>
          <Field label="Meta diária padrão" value={goal} onChangeText={setGoal} keyboardType="decimal-pad" />
          <Field label="Taxa horária mínima" value={rate} onChangeText={setRate} keyboardType="decimal-pad" />
          <Field label="PIN de 4 dígitos" value={pin} onChangeText={setPin} keyboardType="number-pad" maxLength={4} secureTextEntry />
          <View style={styles.switchRow}><View><Text style={{ color: colors.foreground, fontWeight: "900" }}>Ativar Face ID / Biometria</Text><Text style={{ color: colors.mutedForeground }}>Opcional, com PIN como fallback</Text></View><Switch value={barber.settings.biometricEnabled} onValueChange={toggleBiometric} trackColor={{ true: colors.primary, false: colors.muted }} /></View>
          <Button onPress={saveSettings}>Salvar configurações</Button>
        </Card>

        <Card>
          <Title>Backup manual</Title>
          <Text style={{ color: colors.mutedForeground }}>Sincroniza serviços, atendimentos, despesas e registros de horas com o Supabase quando houver internet.</Text>
          <Button tone="secondary" onPress={barber.manualBackup}>Fazer backup agora</Button>
          <Label>{barber.lastSyncAt ? `Último sync: ${barber.lastSyncAt}` : "Ainda não sincronizado"}</Label>
        </Card>

        <Card tone="gold">
          <Label>Tema</Label>
          <Title>Escuro premium ativo</Title>
          <Text style={{ color: colors.mutedForeground }}>Fundo #0F0F0F, lime #A3E635 e gold #FACC15.</Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({ content: { gap: 14, paddingBottom: 20 }, header: { flexDirection: "row", gap: 10, alignItems: "center" }, switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 } });
