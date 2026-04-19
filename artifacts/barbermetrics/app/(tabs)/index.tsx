import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import { Pause, Play, RotateCcw, Square } from "lucide-react-native";
import React, { useMemo, useRef, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Card, Field, Label, Screen, Title } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { useBarber } from "@/lib/BarberContext";
import { decimal, duration, money } from "@/utils/format";

const reasons = ["Cliente atrasou", "Banheiro", "Sem energia", "Outro"];

export default function TimerScreen() {
  const colors = useColors();
  const barber = useBarber();
  const sheetRef = useRef<BottomSheetModal>(null);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [serviceId, setServiceId] = useState(barber.services[0]?.id);
  const selectedService = barber.services.find((item) => item.id === serviceId);
  const [customName, setCustomName] = useState("");
  const [value, setValue] = useState(String(selectedService?.price || ""));
  const [clientName, setClientName] = useState("");
  const statusText = barber.timer.status === "running" ? "Atendimento em andamento" : barber.timer.status === "paused" ? `Pausado: ${barber.timer.pauseReason}` : "Pronto para começar";
  const canFinish = barber.timer.status !== "idle";
  const snapPoints = useMemo(() => ["72%"], []);

  function openFinish() {
    setValue(String(selectedService?.price || ""));
    sheetRef.current?.present();
  }

  function confirmSave() {
    barber.finishAttendance({ serviceId, customServiceName: customName, value: decimal(value), clientName });
    setClientName("");
    setCustomName("");
    sheetRef.current?.dismiss();
  }

  return (
    <Screen>
      <View style={styles.hero}>
        <Label>{statusText}</Label>
        <Text style={[styles.timer, { color: barber.timer.status === "paused" ? colors.warning : colors.primary }]}>{duration(barber.workedSeconds)}</Text>
        <Text style={[styles.paused, { color: colors.warning }]}>Parado {duration(barber.pausedSeconds)}</Text>
      </View>

      <View style={styles.actions}>
        {barber.timer.status === "idle" ? <Button testID="start-timer" onPress={barber.startTimer}>INICIAR</Button> : null}
        {barber.timer.status === "running" ? <Button tone="warning" onPress={() => setPauseOpen(true)}>PAUSAR</Button> : null}
        {barber.timer.status === "paused" ? <Button onPress={barber.resumeTimer}>RETOMAR</Button> : null}
        {canFinish ? <Button tone="danger" onPress={openFinish}>FINALIZAR</Button> : null}
      </View>

      <Card tone="lime">
        <Label>Atalho de produtividade</Label>
        <Title>Meta diária: {money(barber.settings.defaultDailyGoal)}</Title>
        <Text style={{ color: colors.mutedForeground }}>O cronômetro usa timestamps reais, então o tempo continua correto com a tela apagada ou o app em segundo plano.</Text>
      </Card>

      <View style={styles.row}>{[Play, Pause, Square, RotateCcw].map((Icon, index) => <Icon key={index} color={index === 1 ? colors.warning : colors.primary} size={22} />)}</View>

      <Modal visible={pauseOpen} transparent animationType="fade" onRequestClose={() => setPauseOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Card>
            <Title>Motivo da pausa</Title>
            {reasons.map((reason) => (
              <Button key={reason} tone="secondary" onPress={() => { barber.pauseTimer(reason); setPauseOpen(false); }}>{reason}</Button>
            ))}
          </Card>
        </View>
      </Modal>

      <BottomSheetModal ref={sheetRef} snapPoints={snapPoints} backgroundStyle={{ backgroundColor: colors.card }} handleIndicatorStyle={{ backgroundColor: colors.mutedForeground }}>
        <BottomSheetView style={[styles.sheet, { backgroundColor: colors.card }]}> 
          <Title>Confirmar atendimento</Title>
          <ScrollView contentContainerStyle={{ gap: 12 }}>
            <Label>Serviço</Label>
            <View style={styles.serviceGrid}>
              {barber.services.filter((item) => item.is_active).map((service) => (
                <Pressable key={service.id} onPress={() => { setServiceId(service.id); setValue(String(service.price)); }} style={[styles.serviceChip, { borderColor: service.id === serviceId ? colors.primary : colors.border, backgroundColor: service.id === serviceId ? colors.limeSoft : colors.muted }]}> 
                  <Text style={{ color: colors.foreground, fontWeight: "900" }}>{service.name}</Text>
                  <Text style={{ color: colors.mutedForeground }}>{money(service.price)}</Text>
                </Pressable>
              ))}
            </View>
            <Field label="Outro serviço" value={customName} onChangeText={setCustomName} placeholder="Ex: pigmentação" />
            <Field label="Valor cobrado" value={value} onChangeText={setValue} keyboardType="decimal-pad" placeholder="0,00" />
            <Field label="Nome do cliente (opcional)" value={clientName} onChangeText={setClientName} placeholder="Cliente" />
            <Button testID="confirm-attendance" onPress={confirmSave}>Confirmar e Salvar</Button>
          </ScrollView>
        </BottomSheetView>
      </BottomSheetModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, minHeight: 260, alignItems: "center", justifyContent: "center", gap: 8 },
  timer: { fontSize: 58, fontWeight: "900", letterSpacing: -2 },
  paused: { fontSize: 18, fontWeight: "800" },
  actions: { gap: 10 },
  row: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 8 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.72)", justifyContent: "center", padding: 22 },
  sheet: { flex: 1, padding: 18, gap: 14 },
  serviceGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  serviceChip: { width: "47%", borderWidth: 1, borderRadius: 18, padding: 12, gap: 4 },
});
