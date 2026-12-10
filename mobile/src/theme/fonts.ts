import { useFonts } from "expo-font";
import type { TextStyle } from "react-native";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans/800ExtraBold";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { IBMPlexSansArabic_400Regular } from "@expo-google-fonts/ibm-plex-sans-arabic/400Regular";
import { IBMPlexSansArabic_600SemiBold } from "@expo-google-fonts/ibm-plex-sans-arabic/600SemiBold";
import { IBMPlexSansArabic_700Bold } from "@expo-google-fonts/ibm-plex-sans-arabic/700Bold";
import { useTranslation } from "../i18n";

type Role = "display" | "heading" | "body" | "strong";

const latin: Record<Role, string> = {
  display: "PlusJakartaSans_800ExtraBold",
  heading: "PlusJakartaSans_700Bold",
  body: "Inter_400Regular",
  strong: "Inter_600SemiBold",
};

// The Latin fonts have no Arabic letters.
const arabic: Record<Role, string> = {
  display: "IBMPlexSansArabic_700Bold",
  heading: "IBMPlexSansArabic_700Bold",
  body: "IBMPlexSansArabic_400Regular",
  strong: "IBMPlexSansArabic_600SemiBold",
};

const fallbackWeight: Record<Role, TextStyle["fontWeight"]> = {
  display: "800",
  heading: "700",
  body: "400",
  strong: "600",
};

// Never blocks rendering: text shows in the system font until the files load.
export function useType() {
  const { isRTL } = useTranslation();
  const [loaded] = useFonts({
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    Inter_400Regular,
    Inter_600SemiBold,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
  });

  return (role: Role, size: number): TextStyle => ({
    fontSize: size,
    lineHeight: Math.round(size * (isRTL ? 1.6 : 1.35)),
    ...(loaded ? { fontFamily: (isRTL ? arabic : latin)[role] } : { fontWeight: fallbackWeight[role] }),
  });
}
