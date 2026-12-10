import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "./PressableScale";
import { radius, space, useMidnight } from "../../theme/midnight";
import { useType } from "../../theme/fonts";

interface PanelProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text?: string;
  action: string;
  onAction: () => void;
}

// Empty and error states.
export function Panel({ icon, title, text, action, onAction }: PanelProps) {
  const c = useMidnight();
  const type = useType();
  return (
    <View style={[styles.panel, { backgroundColor: c.surfaceAlt }]}>
      <Ionicons name={icon} size={32} color={c.primary} />
      <Text style={[type("heading", 17), styles.center, { color: c.text }]}>{title}</Text>
      {text && <Text style={[type("body", 13), styles.center, { color: c.textSecondary }]}>{text}</Text>}
      <PressableScale onPress={onAction} style={[styles.button, { backgroundColor: c.forest }]}>
        <Text style={[type("strong", 15), { color: c.white }]}>{action}</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: radius.card, padding: space.xl, alignItems: "center", gap: space.sm },
  center: { textAlign: "center", maxWidth: 360 },
  button: { minHeight: 48, borderRadius: radius.button, paddingHorizontal: space.xl, justifyContent: "center", marginTop: space.sm },
});
