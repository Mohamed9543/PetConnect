import { Tabs, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "../../src/i18n";
import { radius, useMidnight } from "../../src/theme/midnight";
import { useType } from "../../src/theme/fonts";

type IconName = keyof typeof Ionicons.glyphMap;

function TabIcon({ focused, active, inactive }: { focused: boolean; active: IconName; inactive: IconName }) {
  const c = useMidnight();
  return <Ionicons name={focused ? active : inactive} color={focused ? c.primary : c.textSecondary} size={24} />;
}

export default function TabsLayout() {
  const c = useMidnight();
  const type = useType();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const sidebar = width >= 1024;
  const { fontFamily, fontWeight } = type("strong", 11);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: sidebar ? "left" : "bottom",
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textSecondary,
        tabBarShowLabel: true,
        tabBarLabelStyle: { fontSize: 11, lineHeight: 18, fontFamily, fontWeight },
        tabBarActiveBackgroundColor: sidebar ? c.surfaceAlt : "transparent",
        tabBarStyle: sidebar
          ? { backgroundColor: c.surface, borderColor: c.border, paddingTop: 16 }
          : {
              height: 72 + insets.bottom,
              paddingTop: 6,
              paddingBottom: 8 + insets.bottom,
              borderTopColor: c.border,
              borderTopWidth: 1,
              backgroundColor: c.surface,
            },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tabs.home"),
          tabBarAccessibilityLabel: t("tabs.home"),
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} active="home" inactive="home-outline" />,
        }}
      />
      <Tabs.Screen
        name="animals"
        options={{
          title: t("tabs.animals"),
          tabBarAccessibilityLabel: t("tabs.animals"),
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} active="paw" inactive="paw-outline" />,
        }}
      />
      <Tabs.Screen
        name="post"
        options={{
          // This tab is only a button: the press is cancelled below and opens
          // the "/publish" modal. (`href: null` would remove it from the bar.)
          title: t("tabs.publish"),
          tabBarAccessibilityLabel: t("tabs.publish"),
          tabBarIcon: () => (
            <View
              style={{
                width: 44,
                height: sidebar ? 44 : 32,
                borderRadius: radius.button,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: c.lime,
              }}
            >
              <Ionicons name="add" color={c.ink} size={24} />
            </View>
          ),
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push("/publish");
          },
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: t("tabs.messages"),
          tabBarAccessibilityLabel: t("tabs.messages"),
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} active="chatbubble" inactive="chatbubble-outline" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t("tabs.profile"),
          tabBarAccessibilityLabel: t("tabs.profile"),
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} active="person" inactive="person-outline" />,
        }}
      />
    </Tabs>
  );
}
