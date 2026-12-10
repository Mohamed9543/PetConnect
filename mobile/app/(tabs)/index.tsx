import { useCallback, useEffect, useState } from "react";
import { FlatList, Platform, RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../src/api/client";
import { AnimalPortrait } from "../../src/components/home/AnimalPortrait";
import { HomeHero, QuickActions } from "../../src/components/home/HomeHero";
import { Panel } from "../../src/components/home/Panel";
import { PressableScale } from "../../src/components/home/PressableScale";
import { ReportCard } from "../../src/components/home/ReportCard";
import { SectionHeader } from "../../src/components/home/SectionHeader";
import { filterByType, gridColumns, inCity, type TypeFilter } from "../../src/components/home/homeData";
import { Avatar, Skeleton } from "../../src/components/ui";
import { useAuthStore } from "../../src/store/authStore";
import { useToastStore } from "../../src/store/toastStore";
import { useTranslation } from "../../src/i18n";
import { maxContentWidth, radius, space, useMidnight } from "../../src/theme/midnight";
import { useType } from "../../src/theme/fonts";
import type { Animal, Report } from "../../src/types";

const FILTERS: { value: TypeFilter; labelKey: string }[] = [
  { value: "all", labelKey: "common.all" },
  { value: "dog", labelKey: "common.dogName" },
  { value: "cat", labelKey: "common.catName" },
  { value: "other", labelKey: "home.otherAnimals" },
];

export default function Home() {
  const c = useMidnight();
  const type = useType();
  const { t, isRTL } = useTranslation();
  const { width } = useWindowDimensions();
  const user = useAuthStore((state) => state.user);
  const showToast = useToastStore((state) => state.show);

  const [animals, setAnimals] = useState<Animal[] | null>(null);
  const [reports, setReports] = useState<Report[] | null>(null);
  const [animalsFailed, setAnimalsFailed] = useState(false);
  const [reportsFailed, setReportsFailed] = useState(false);
  const [unread, setUnread] = useState(false);
  const [filter, setFilter] = useState<TypeFilter>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [listWidth, setListWidth] = useState(0);

  // Each request fails on its own, so one outage does not blank the screen.
  const load = useCallback(async () => {
    const [animalsRes, reportsRes] = await Promise.allSettled([api.get("/animals"), api.get("/reports")]);
    setAnimalsFailed(animalsRes.status === "rejected");
    setReportsFailed(reportsRes.status === "rejected");
    setAnimals((prev) => (animalsRes.status === "fulfilled" ? animalsRes.value.data : prev ?? []));
    setReports((prev) => (reportsRes.status === "fulfilled" ? reportsRes.value.data.slice(0, 10) : prev ?? []));
    if (animalsRes.status === "rejected") showToast(t("home.loadError"), "error");
  }, [showToast, t]);

  useEffect(() => {
    load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      api
        .get("/notifications")
        .then(({ data }) => setUnread(data.some((n: { read: boolean }) => !n.read)))
        .catch(() => setUnread(false));
    }, [])
  );

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const columns = gridColumns(width);
  const gap = space.md;
  // Measured, so the sidebar on wide screens is taken into account.
  const contentWidth = Math.min(listWidth || width, maxContentWidth) - space.lg * 2;
  const cardWidth = Math.floor((contentWidth - gap * (columns - 1)) / columns);
  const wide = contentWidth >= 720;

  const loading = animals === null;
  const visible = filterByType(animals ?? [], filter);
  const nearby = inCity(animals ?? [], user?.city);

  const header = (
    <View>
      <View style={styles.topBar}>
        <PressableScale
          accessibilityLabel={t("tabs.profile")}
          onPress={() => router.push("/(tabs)/profile")}
          style={styles.identity}
        >
          {user?.avatar ? (
            <Avatar uri={user.avatar} name={`${user.firstName} ${user.lastName}`} size={48} />
          ) : (
            <View style={[styles.initials, { backgroundColor: c.forest }]}>
              <Text style={[type("heading", 17), { color: c.lime }]}>
                {`${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.shrink}>
            <Text numberOfLines={1} style={[type("heading", 17), { color: c.text }]}>
              {t("home.hello", { name: user?.firstName ?? "" })}
            </Text>
            <Text numberOfLines={1} style={[type("body", 13), { color: c.textSecondary }]}>
              {user?.city || t("home.yourCity")}
            </Text>
          </View>
        </PressableScale>
        <PressableScale
          accessibilityLabel={t("notifications.title")}
          onPress={() => router.push("/notifications")}
          style={[styles.iconButton, { backgroundColor: c.surface, borderColor: c.border }]}
        >
          <Ionicons name="notifications-outline" size={22} color={c.text} />
          {unread && <View style={[styles.dot, { backgroundColor: c.coral, borderColor: c.surface }]} />}
        </PressableScale>
      </View>

      <PressableScale
        accessibilityRole="search"
        accessibilityLabel={t("home.searchPlaceholder")}
        onPress={() => router.push("/(tabs)/animals")}
        style={[styles.search, { backgroundColor: c.surface, borderColor: c.border }]}
      >
        <Ionicons name="search" size={20} color={c.textSecondary} />
        <Text style={[type("body", 15), { color: c.textSecondary }]}>{t("home.searchPlaceholder")}</Text>
      </PressableScale>

      <HomeHero wide={wide} />
      <QuickActions />

      <SectionHeader title={t("home.recentReports")} action={t("home.viewMap")} onAction={() => router.push("/map")} />
      {reports === null ? (
        <Skeleton height={114} width={260} radius={radius.card} />
      ) : reports.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap }}>
          {reports.map((report) => (
            <ReportCard key={report._id} report={report} />
          ))}
        </ScrollView>
      ) : reportsFailed ? (
        <Panel icon="cloud-offline-outline" title={t("home.reportsError")} action={t("common.retry")} onAction={load} />
      ) : (
        <Panel
          icon="search-outline"
          title={t("home.noReports")}
          text={t("home.noReportsText")}
          action={t("home.reportLost")}
          onAction={() => router.push("/report/lost")}
        />
      )}

      {nearby.length > 0 && (
        <>
          <SectionHeader title={t("home.nearYou", { city: user?.city?.trim() ?? "" })} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap }}>
            {nearby.map((animal) => (
              <AnimalPortrait key={animal._id} animal={animal} width={160} />
            ))}
          </ScrollView>
        </>
      )}

      <SectionHeader
        title={t("home.lookingForHome")}
        action={t("common.seeAll")}
        onAction={() => router.push("/(tabs)/animals")}
      />
      {(animals?.length ?? 0) > 0 && (
        <View style={styles.chips}>
          {FILTERS.map(({ value, labelKey }) => {
            const active = filter === value;
            return (
              <PressableScale
                key={value}
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(value)}
                style={[
                  styles.chip,
                  { backgroundColor: active ? c.forest : c.surface, borderColor: active ? c.forest : c.border },
                ]}
              >
                <Text style={[type("strong", 13), { color: active ? c.white : c.text }]}>{t(labelKey)}</Text>
              </PressableScale>
            );
          })}
        </View>
      )}
      {loading && (
        <View style={[styles.chips, { gap }]}>
          {Array.from({ length: columns }, (_, i) => (
            <Skeleton key={i} width={cardWidth} height={cardWidth * 1.25} radius={radius.card} />
          ))}
        </View>
      )}
    </View>
  );

  const empty = loading ? null : animalsFailed && animals.length === 0 ? (
    <Panel icon="cloud-offline-outline" title={t("home.loadError")} action={t("common.retry")} onAction={load} />
  ) : animals.length > 0 ? (
    <Panel icon="paw-outline" title={t("home.noneOfType")} action={t("common.all")} onAction={() => setFilter("all")} />
  ) : (
    <Panel
      icon="paw-outline"
      title={t("home.emptyTitle")}
      text={t("home.emptyDescription")}
      action={t("home.publishListing")}
      onAction={() => router.push("/report/adopt")}
    />
  );

  const footer = (
    <PressableScale
      accessibilityLabel={t("assistant.title")}
      onPress={() => router.push("/assistant")}
      style={[styles.assistant, { backgroundColor: c.surfaceAlt }]}
    >
      <View style={[styles.assistantIcon, { backgroundColor: c.lime }]}>
        <Ionicons name="chatbubble-ellipses-outline" size={22} color={c.ink} />
      </View>
      <View style={styles.flex}>
        <Text style={[type("heading", 17), { color: c.text }]}>{t("assistant.title")}</Text>
        <Text style={[type("body", 13), { color: c.textSecondary }]}>{t("home.assistantText")}</Text>
      </View>
      <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color={c.textSecondary} />
    </PressableScale>
  );

  return (
    <SafeAreaView
      style={[styles.flex, { backgroundColor: c.background }]}
      edges={["top"]}
      // The browser needs the direction set explicitly; native flips by itself.
      {...(Platform.OS === "web" ? ({ dir: isRTL ? "rtl" : "ltr" } as object) : null)}
    >
      <FlatList
        // numColumns cannot change on a mounted list.
        key={columns}
        onLayout={(e) => setListWidth(e.nativeEvent.layout.width)}
        data={visible}
        numColumns={columns}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <AnimalPortrait animal={item} width={cardWidth} />}
        columnWrapperStyle={{ gap, marginBottom: space.lg }}
        contentContainerStyle={styles.content}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={footer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.primary} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  initials: { width: 48, height: 48, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  content: { padding: space.lg, paddingBottom: space.xxl, width: "100%", maxWidth: maxContentWidth, alignSelf: "center" },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.md, marginBottom: space.lg },
  identity: { flexDirection: "row", alignItems: "center", gap: space.md, flexShrink: 1, minHeight: 48 },
  iconButton: { width: 48, height: 48, borderRadius: radius.pill, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  dot: { position: "absolute", top: 10, end: 11, width: 11, height: 11, borderRadius: radius.pill, borderWidth: 2 },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    minHeight: 52,
    borderWidth: 1,
    borderRadius: radius.button,
    paddingHorizontal: space.lg,
    marginBottom: space.lg,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm, marginBottom: space.lg },
  chip: { minHeight: 44, justifyContent: "center", paddingHorizontal: space.lg, borderRadius: radius.button, borderWidth: 1 },
  assistant: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.card,
    marginTop: space.xxl,
  },
  assistantIcon: { width: 48, height: 48, borderRadius: radius.button, alignItems: "center", justifyContent: "center" },
});
