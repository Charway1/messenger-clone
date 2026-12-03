
import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import SearchBar from "../../../components/ui/SearchBar";
import { useAppTheme } from "../../../hooks/useAppTheme";

interface Props {
  query: string;
  onChangeQuery: (value: string) => void;
  matchCount: number;
  activeIndex: number;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
}

export default function ConversationSearch({
  query,
  onChangeQuery,
  matchCount,
  activeIndex,
  onPrevious,
  onNext,
  onClose,
}: Props) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.input}>
          <SearchBar
            value={query}
            onChangeText={onChangeQuery}
            placeholder="Search in conversation"
          />
        </View>

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close search"
        >
          <Ionicons
            name="close"
            size={24}
            color={colors.textSecondary}
          />
        </Pressable>
      </View>

      <View style={styles.row}>
        <Text
          accessibilityLiveRegion="polite"
          style={[
            styles.result,
            { color: colors.textSecondary },
          ]}
        >
          {!query.trim()
            ? "Search message history"
            : matchCount
              ? `${activeIndex + 1} of ${matchCount} matches`
              : "No matches found"}
        </Text>

        <Pressable
          onPress={onPrevious}
          disabled={!matchCount}
          accessibilityLabel="Previous match"
          accessibilityRole="button"
        >
          <Ionicons
            name="chevron-up"
            size={24}
            color={
              matchCount
                ? colors.primary
                : colors.textSecondary
            }
          />
        </Pressable>

        <Pressable
          onPress={onNext}
          disabled={!matchCount}
          accessibilityLabel="Next match"
          accessibilityRole="button"
        >
          <Ionicons
            name="chevron-down"
            size={24}
            color={
              matchCount
                ? colors.primary
                : colors.textSecondary
            }
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  input: {
    flex: 1,
  },
  result: {
    flex: 1,
    fontSize: 13,
  },
});