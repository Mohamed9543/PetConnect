import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "./PressableScale";
import { useTranslation } from "../../i18n";
import { useFavoritesStore } from "../../store/favoritesStore";
import { useToastStore } from "../../store/toastStore";
import { radius, space, useMidnight } from "../../theme/midnight";
import { useType } from "../../theme/fonts";
import type { Animal } from "../../types";

export const AnimalPortrait = memo(function AnimalPortrait({ animal, width }: { animal: Animal; width: number }) {
  const c = useMidnight();
  const type = useType();
  const { t } = useTranslation();
  const isFavorite = useFavoritesStore((state) => state.ids.has(animal._id));
  const toggle = useFavoritesStore((state) => state.toggle);
  const showToast = useToastStore((state) => state.show);

  const age = `${animal.age} ${animal.age > 1 ? t("animal.ageYears") : t("animal.ageYear")}`;
  const verified = animal.owner?.role === "association" && animal.owner?.verified;

  return (
    <View style={{ width }}>
      <PressableScale
        accessibilityRole="link"
        accessibilityLabel={t("animal.viewDetails", { name: animal.name })}
        onPress={() => router.push(`/animal/${animal._id}`)}
      >
        <View style={[styles.photo, { backgroundColor: c.surfaceAlt, height: width * 1.25 }]}>
          {animal.images?.[0] ? (
            <Image source={animal.images[0]} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
          ) : (
            <Ionicons name="paw" size={40} color={c.textSecondary} />
          )}
          {animal.status !== "available" && (
            <View style={[styles.status, { backgroundColor: c.sand }]}>
              <Text style={[type("strong", 11), { color: c.ink }]}>
                {animal.status === "pending" ? t("animal.statusPending") : t("animal.statusAdopted")}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.nameRow}>
          <Text numberOfLines={1} style={[type("heading", 17), styles.shrink, { color: c.text }]}>
            {animal.name}
          </Text>
          {verified && <Ionicons name="checkmark-circle" size={16} color={c.info} />}
        </View>
        <Text numberOfLines={1} style={[type("body", 13), { color: c.textSecondary }]}>
          {age} · {animal.location?.city || t("common.locationUnspecified")}
        </Text>
      </PressableScale>

      {/* A sibling of the card, not a child: nested buttons break clicks on web. */}
      <PressableScale
        onPress={() => toggle(animal._id).catch(() => showToast(t("animal.favoriteError"), "error"))}
        accessibilityLabel={isFavorite ? t("animal.removeFavorite") : t("animal.addFavorite")}
        accessibilityState={{ selected: isFavorite }}
        style={[styles.favorite, { backgroundColor: isFavorite ? c.coral : c.white }]}
      >
        <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={20} color={c.ink} />
      </PressableScale>
    </View>
  );
});

const styles = StyleSheet.create({
  photo: { borderRadius: radius.card, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  status: {
    position: "absolute",
    bottom: space.sm,
    start: space.sm,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  nameRow: { flexDirection: "row", alignItems: "center", gap: space.xs, marginTop: space.sm },
  shrink: { flexShrink: 1 },
  favorite: {
    position: "absolute",
    top: space.sm,
    end: space.sm,
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
});
