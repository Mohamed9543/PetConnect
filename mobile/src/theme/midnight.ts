// "Midnight Forest" design tokens (see DESIGN_SYSTEM.md). Used by the redesigned
// screens only; screens not yet redesigned still use src/constants/theme.ts.
import { useResolvedTheme } from "../store/themeStore";

// Colours that stay the same in both themes.
const brand = {
  ink: "#172321",
  forest: "#234B3B",
  lime: "#D8F36A",
  coral: "#F28C78",
  sand: "#E9DFC9",
  sage: "#B8CDBB",
  white: "#FFFFFF",
  onForestMuted: "#D5E2D8",
};

const light = {
  ...brand,
  background: "#F5F5EF",
  surface: "#FFFFFF",
  surfaceAlt: "#EBEEE7",
  text: "#172321",
  textSecondary: "#5C6960",
  border: "#DCE2DA",
  primary: "#234B3B",
  info: "#3D63AB",
};

const dark: typeof light = {
  ...brand,
  background: "#101815",
  surface: "#19231E",
  surfaceAlt: "#233129",
  text: "#F5F5EF",
  textSecondary: "#B0BDB3",
  border: "#34463A",
  primary: "#8FC7A8",
  info: "#9DB8EC",
};

export type MidnightColors = typeof light;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };
export const radius = { sm: 8, button: 14, card: 20, hero: 28, pill: 999 };
export const maxContentWidth = 1200;

export function useMidnight(): MidnightColors {
  return useResolvedTheme() === "dark" ? dark : light;
}
