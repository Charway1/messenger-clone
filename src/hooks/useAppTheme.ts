
import { useColorScheme } from "react-native";
import {
  lightColors,
  darkColors,
} from "../theme/colors";
import { useThemeStore } from "../store/useThemeStore";

export function useAppTheme() {
  const systemTheme = useColorScheme();
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);

  const isDark =
    mode === "system"
      ? systemTheme === "dark"
      : mode === "dark";

  return {
    colors: isDark ? darkColors : lightColors,
    isDark,
    mode,
    setMode,
  };
}
