
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  SafeAreaProvider,
  SafeAreaView,
} from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useAppTheme } from "./src/hooks/useAppTheme";
import { spacing, borderRadius } from "./src/theme/spacing";
import { typography } from "./src/theme/typography";

function MessengerApp() {
  const { colors, isDark, mode, setMode } = useAppTheme();

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar style={isDark ? "light" : "dark"} />

      <View style={styles.content}>
        <View
          style={[
            styles.logo,
            { backgroundColor: colors.primary },
          ]}
        >
          <Ionicons
            name="chatbubble-ellipses"
            size={42}
            color="#FFFFFF"
          />
        </View>

        <Text
          style={[
            styles.title,
            { color: colors.text },
          ]}
        >
          Messenger V2
        </Text>

        <Text
          style={[
            styles.subtitle,
            { color: colors.textSecondary },
          ]}
        >
          Connect. Communicate. Stay close.
        </Text>

        <View
          style={[
            styles.themeCard,
            { backgroundColor: colors.surface },
          ]}
        >
          <Text
            style={[
              styles.label,
              { color: colors.text },
            ]}
          >
            Appearance
          </Text>

          {(["light", "dark", "system"] as const).map(
            (item) => (
              <Pressable
                key={item}
                onPress={() => setMode(item)}
                accessibilityRole="radio"
                accessibilityState={{
                  checked: mode === item,
                }}
                style={[
                  styles.option,
                  {
                    borderColor:
                      mode === item
                        ? colors.primary
                        : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: colors.text,
                    textTransform: "capitalize",
                  }}
                >
                  {item}
                </Text>

                {mode === item && (
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color={colors.primary}
                  />
                )}
              </Pressable>
            )
          )}
        </View>

        <Text
          style={[
            styles.footer,
            { color: colors.textSecondary },
          ]}
        >
          Foundation • Version 2.0
        </Text>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MessengerApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    flex: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },

  logo: {
    width: 88,
    height: 88,
    borderRadius: borderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: spacing.xl,
  },

  title: {
    fontSize: typography.fontSize.xxxl,
    fontWeight: typography.fontWeight.bold,
    textAlign: "center",
  },

  subtitle: {
    fontSize: typography.fontSize.md,
    textAlign: "center",
    marginTop: spacing.sm,
    marginBottom: spacing.xxl,
  },

  themeCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    gap: spacing.md,
  },

  label: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing.xs,
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    minHeight: 54,
  },

  footer: {
    marginTop: spacing.xxl,
    textAlign: "center",
    fontSize: typography.fontSize.sm,
  },
});
