import { StyleSheet, Text, View, type ImageSourcePropType } from "react-native";
import { Image } from "expo-image";
import { router, type Href } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "./PressableScale";
import { useTranslation } from "../../i18n";
import { radius, space, useMidnight } from "../../theme/midnight";
import { useType } from "../../theme/fonts";

// Replace the photos in assets/images/photos (see CREDITS.md there).
const heroPhoto = require("../../../assets/images/photos/hero-dog.jpg");
const lostPhoto = require("../../../assets/images/photos/lost-dog.jpg");
const foundPhoto = require("../../../assets/images/photos/kitten.jpg");

export function HomeHero({ wide }: { wide: boolean }) {
  const c = useMidnight();
  const type = useType();
  const { t, isRTL } = useTranslation();

  return (
    <View style={wide ? styles.heroWide : undefined}>
      <View style={[styles.heroPhoto, wide && styles.heroPhotoWide]}>
        <Image
          source={heroPhoto}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          accessibilityLabel={t("home.heroPhotoLabel")}
        />
      </View>
      <View style={[styles.heroPanel, { backgroundColor: c.forest }, wide ? styles.heroPanelWide : styles.heroPanelStacked]}>
        <Text style={[type("strong", 12), { color: c.lime }]}>{t("home.tagline")}</Text>
        <Text accessibilityRole="header" style={[type("display", wide ? 40 : 28), { color: c.white }]}>
          {t("home.headline")}
        </Text>
        <Text style={[type("body", 15), { color: c.onForestMuted }]}>{t("home.heroText")}</Text>
        <PressableScale onPress={() => router.push("/(tabs)/animals")} style={[styles.cta, { backgroundColor: c.lime }]}>
          <Text style={[type("strong", 15), { color: c.ink }]}>{t("home.explore")}</Text>
          <Ionicons name={isRTL ? "arrow-back" : "arrow-forward"} size={18} color={c.ink} />
        </PressableScale>
      </View>
    </View>
  );
}

function PhotoAction({ photo, label, color, href }: { photo: ImageSourcePropType; label: string; color: string; href: Href }) {
  const c = useMidnight();
  const type = useType();
  return (
    <PressableScale
      accessibilityLabel={label}
      onPress={() => router.push(href)}
      style={[styles.photoAction, { backgroundColor: color }]}
    >
      <Image source={photo as number} style={styles.actionPhoto} contentFit="cover" accessible={false} />
      <Text style={[type("heading", 15), styles.actionLabel, { color: c.ink }]}>{label}</Text>
    </PressableScale>
  );
}

function RowAction({ icon, label, href }: { icon: keyof typeof Ionicons.glyphMap; label: string; href: Href }) {
  const c = useMidnight();
  const type = useType();
  return (
    <PressableScale
      accessibilityLabel={label}
      onPress={() => router.push(href)}
      style={[styles.rowAction, { backgroundColor: c.surface, borderColor: c.border }]}
    >
      <Ionicons name={icon} size={22} color={c.primary} />
      <Text style={[type("strong", 13), styles.rowLabel, { color: c.text }]}>{label}</Text>
    </PressableScale>
  );
}

export function QuickActions() {
  const c = useMidnight();
  const { t } = useTranslation();
  return (
    <View style={styles.actions}>
      <View style={styles.row}>
        <PhotoAction photo={lostPhoto} label={t("home.reportLost")} color={c.coral} href="/report/lost" />
        <PhotoAction photo={foundPhoto} label={t("home.reportFound")} color={c.sand} href="/report/found" />
      </View>
      <View style={styles.row}>
        <RowAction icon="map-outline" label={t("home.map")} href="/map" />
        <RowAction icon="add-circle-outline" label={t("home.offerAdoption")} href="/report/adopt" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroWide: { flexDirection: "row", gap: space.lg, alignItems: "stretch" },
  heroPhoto: { height: 300, borderRadius: radius.hero, overflow: "hidden" },
  heroPhotoWide: { flex: 3, height: 420 },
  heroPanel: { borderRadius: radius.hero, padding: space.xl, gap: space.sm },
  heroPanelStacked: { marginTop: -space.xxxl, marginHorizontal: space.md },
  heroPanelWide: { flex: 2, justifyContent: "center" },
  cta: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    minHeight: 48,
    paddingHorizontal: space.xl,
    borderRadius: radius.button,
    marginTop: space.sm,
  },
  actions: { marginTop: space.lg, gap: space.md },
  row: { flexDirection: "row", gap: space.md },
  photoAction: { flex: 1, borderRadius: radius.card, padding: space.sm },
  actionPhoto: { height: 110, borderRadius: radius.button },
  actionLabel: { paddingHorizontal: space.xs, paddingTop: space.sm, paddingBottom: space.xs },
  rowAction: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    minHeight: 56,
    borderRadius: radius.button,
    borderWidth: 1,
    paddingHorizontal: space.md,
  },
  rowLabel: { flex: 1 },
});
