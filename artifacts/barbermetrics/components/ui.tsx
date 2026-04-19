import React from "react";
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { useColors } from "@/hooks/useColors";

export function Screen({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return <View style={[styles.screen, { backgroundColor: colors.background }]}>{children}</View>;
}

export function Card({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "lime" | "gold" | "danger" }) {
  const colors = useColors();
  const backgroundColor = tone === "lime" ? colors.limeSoft : tone === "gold" ? colors.goldSoft : tone === "danger" ? "#3B1111" : colors.card;
  return <View style={[styles.card, { backgroundColor, borderColor: colors.border, borderRadius: colors.radius }]}>{children}</View>;
}

export function Label({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return <Text style={[styles.label, { color: colors.mutedForeground }]}>{children}</Text>;
}

export function Title({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return <Text style={[styles.title, { color: colors.foreground }]}>{children}</Text>;
}

export function Value({ children, color }: { children: React.ReactNode; color?: string }) {
  const colors = useColors();
  return <Text style={[styles.value, { color: color || colors.foreground }]}>{children}</Text>;
}

export function Button({ children, onPress, tone = "primary", disabled = false, testID }: { children: React.ReactNode; onPress: () => void; tone?: "primary" | "secondary" | "warning" | "danger"; disabled?: boolean; testID?: string }) {
  const colors = useColors();
  const bg = tone === "primary" ? colors.primary : tone === "warning" ? colors.warning : tone === "danger" ? colors.danger : colors.secondary;
  const fg = tone === "primary" ? colors.primaryForeground : tone === "warning" ? colors.accentForeground : "#FFFFFF";
  return (
    <Pressable testID={testID} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.72 : 1, borderRadius: colors.radius }]}>
      <Text style={[styles.buttonText, { color: fg }]}>{children}</Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label?: string }) {
  const colors = useColors();
  return (
    <View style={{ gap: 8 }}>
      {props.label ? <Label>{props.label}</Label> : null}
      <TextInput
        placeholderTextColor={colors.mutedForeground}
        {...props}
        style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted, borderRadius: colors.radius }, props.style]}
      />
    </View>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { label: string; value: T }[]; onChange: (value: T) => void }) {
  const colors = useColors();
  return (
    <View style={[styles.segmented, { backgroundColor: colors.muted, borderRadius: colors.radius }]}> 
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable key={option.value} onPress={() => onChange(option.value)} style={[styles.segment, { backgroundColor: active ? colors.primary : "transparent", borderRadius: colors.radius - 6 }]}>
            <Text style={{ color: active ? colors.primaryForeground : colors.mutedForeground, fontWeight: "800" }}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingBottom: 104, gap: 14 },
  card: { padding: 16, borderWidth: 1, gap: 8 },
  label: { fontSize: 12, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.8 },
  title: { fontSize: 22, fontWeight: "800" },
  value: { fontSize: 26, fontWeight: "900" },
  button: { minHeight: 52, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  buttonText: { fontSize: 15, fontWeight: "900" },
  input: { minHeight: 50, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  segmented: { padding: 4, flexDirection: "row", gap: 4 },
  segment: { flex: 1, alignItems: "center", paddingVertical: 10 },
});
