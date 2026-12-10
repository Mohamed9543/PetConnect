import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "./PressableScale";
import { useTranslation } from "../../i18n";
import { radius, space, useMidnight } from "../../theme/midnight";
import { useType } from "../../theme/fonts";
import type { Report } from "../../types";

export function ReportCard({ report }: { report: Report }) {
  const c = useMidnight();
  const type = useType();
  const { t, locale } = useTranslation();
  const lost = report.type === "lost";
  const name =
    report.animalName ||
    t(report.animalType === "dog" ? "common.dogName" : report.animalType === "cat" ? "common.catName" : "common.animalName");
  const date = new Date(report.date).toLocaleDateString(locale === "ary" ? "ar-TN" : locale);

  return (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={t("home.viewReport", { reference: report.reference })}
      onPress={() => router.push(`/report/${report._id}`)}
      style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}
    >
      <View style={[styles.photo, { backgroundColor: c.surfaceAlt }]}>
        {report.images?.[0] ? (
          <Image source={report.images[0]} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        ) : (
          <Ionicons name="paw" size={28} color={c.textSecondary} />
        )}
      </View>
      <View style={styles.body}>
        {/* Status is carried by the words, not only the colour. */}
        <View style={[styles.badge, { backgroundColor: lost ? c.coral : c.sage }]}>
          <Text style={[type("strong", 11), { color: c.ink }]}>{t(lost ? "common.lostLabel" : "common.foundLabel")}</Text>
        </View>
        <Text numberOfLines={1} style={[type("heading", 15), { color: c.text }]}>
          {name}
        </Text>
        <Text numberOfLines={1} style={[type("body", 12), { color: c.textSecondary }]}>
          {report.location?.address || date}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { width: 260, flexDirection: "row", borderRadius: radius.card, borderWidth: 1, padding: space.sm, gap: space.md },
  photo: { width: 88, height: 96, borderRadius: radius.button, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  body: { flex: 1, justifyContent: "center", gap: 2 },
  badge: { alignSelf: "flex-start", paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.sm, marginBottom: space.xs },
});
