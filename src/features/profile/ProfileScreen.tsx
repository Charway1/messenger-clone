
import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import Avatar from "../../components/ui/Avatar";
import { useAppTheme } from "../../hooks/useAppTheme";
import { useChatStore } from "../../store/useChatStore";
import { ThemeMode } from "../../store/useThemeStore";

const appearanceOptions: {
  label: string;
  value: ThemeMode;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    label: "Light",
    value: "light",
    icon: "sunny-outline",
  },
  {
    label: "Dark",
    value: "dark",
    icon: "moon-outline",
  },
  {
    label: "System default",
    value: "system",
    icon: "desktop-outline",
  },
];

export default function ProfileScreen() {
  const { colors, mode, setMode } = useAppTheme();

  const currentUser = useChatStore(
    (state) => state.currentUser
  );

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text
          style={[
            styles.heading,
            { color: colors.text },
          ]}
        >
          Profile
        </Text>

        <View style={styles.profile}>
          <Avatar
            name={currentUser.name}
            uri={currentUser.avatar}
            size={96}
            isOnline
          />

          <Text
            style={[
              styles.name,
              { color: colors.text },
            ]}
          >
            {currentUser.name}
          </Text>

          <Text style={{ color: colors.textSecondary }}>
            @{currentUser.username}
          </Text>
        </View>

        <Text
          style={[
            styles.sectionTitle,
            { color: colors.textSecondary },
          ]}
        >
          APPEARANCE
        </Text>

        <View
          style={[
            styles.section,
            { backgroundColor: colors.surface },
          ]}
        >
          {appearanceOptions.map((item) => (
            <Pressable
              key={item.value}
              onPress={() => setMode(item.value)}
              accessibilityRole="radio"
              accessibilityState={{
                checked: mode === item.value,
              }}
              style={styles.option}
            >
              <Ionicons
                name={item.icon}
                size={23}
                color={colors.primary}
              />

              <Text
                style={[
                  styles.optionLabel,
                  { color: colors.text },
                ]}
              >
                {item.label}
              </Text>

              {mode === item.value && (
                <Ionicons
                  name="checkmark-circle"
                  size={23}
                  color={colors.primary}
                />
              )}
            </Pressable>
          ))}
        </View>

        <Text
          style={[
            styles.sectionTitle,
            { color: colors.textSecondary },
          ]}
        >
          ABOUT
        </Text>

        <View
          style={[
            styles.section,
            { backgroundColor: colors.surface },
          ]}
        >
          <View style={styles.option}>
            <Ionicons
              name="information-circle-outline"
              size={23}
              color={colors.primary}
            />

            <Text
              style={[
                styles.optionLabel,
                { color: colors.text },
              ]}
            >
              Messenger V2
            </Text>

            <Text style={{ color: colors.textSecondary }}>
              2.0
            </Text>
          </View>

          <Text
            style={{
              padding: 16,
              color: colors.textSecondary,
              lineHeight: 21,
            }}
          >
            Development preview. Messages and preferences
            are currently stored on this device.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 0,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  heading: {
    fontSize: 30,
    fontWeight: "700",
  },
  profile: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 10,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
  },
  section: {
    borderRadius: 16,
    overflow: "hidden",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
    minHeight: 56,
  },
  optionLabel: {
    flex: 1,
    fontSize: 16,
  },
});