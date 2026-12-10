import { StyleSheet, Text, View } from "react-native";
import { PressableScale } from "./PressableScale";
import { space, useMidnight } from "../../theme/midnight";
import { useType } from "../../theme/fonts";

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const c = useMidnight();
  const type = useType();
  return (
    <View style={styles.row}>
      <Text accessibilityRole="header" style={[type("heading", 20), styles.title, { color: c.text }]}>
        {title}
      </Text>
      {action && (
        <PressableScale onPress={onAction} style={styles.action}>
          <Text style={[type("strong", 13), { color: c.primary }]}>{action}</Text>
        </PressableScale>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: space.xxl, marginBottom: space.md },
  title: { flexShrink: 1 },
  action: { minHeight: 44, justifyContent: "center", paddingStart: space.md },
});
