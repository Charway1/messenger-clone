
import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";

import { useAppTheme } from "../../../hooks/useAppTheme";

const categories = {
  Smileys: [
    "😀", "😃", "😄", "😁", "😆", "😂",
    "🤣", "😊", "😍", "🥰", "😘", "😎",
    "🤔", "😏", "😴", "😭", "😢", "😡",
    "😮", "🥳", "🙃", "😅", "🤩", "😇",
  ],

  Gestures: [
    "👍", "👎", "👏", "🙌", "🤝", "🙏",
    "👋", "✌️", "🤞", "👌", "💪", "🫶",
  ],

  Hearts: [
    "❤️", "🧡", "💛", "💚", "💙", "💜",
    "🖤", "🤍", "🤎", "💔", "💕", "💖",
  ],

  Objects: [
    "🔥", "✨", "🎉", "🎂", "🎁", "💯",
    "⭐", "☀️", "🌙", "☕", "🍕", "🎵",
    "📸", "💻", "📱", "🚀", "🏆", "⚽",
  ],
};

type Category = keyof typeof categories;

interface Props {
  onSelect: (emoji: string) => void;
}

export default function EmojiPicker({
  onSelect,
}: Props) {
  const { colors } = useAppTheme();

  const [category, setCategory] =
    useState<Category>("Smileys");

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
      >
        {(Object.keys(categories) as Category[])
          .map((item) => (
            <Pressable
              key={item}
              onPress={() => setCategory(item)}
              accessibilityRole="button"
              accessibilityState={{
                selected: category === item,
              }}
              style={[
                styles.category,
                {
                  backgroundColor:
                    category === item
                      ? colors.primary
                      : colors.surfaceSecondary,
                },
              ]}
            >
              <Text
                style={{
                  color:
                    category === item
                      ? "#FFFFFF"
                      : colors.text,
                  fontSize: 12,
                  fontWeight: "600",
                }}
              >
                {item}
              </Text>
            </Pressable>
          ))}
      </ScrollView>

      <ScrollView
        style={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.grid}>
          {categories[category].map((emoji) => (
            <Pressable
              key={emoji}
              onPress={() => onSelect(emoji)}
              accessibilityRole="button"
              accessibilityLabel={`Insert ${emoji}`}
              style={styles.emoji}
            >
              <Text style={{ fontSize: 27 }}>
                {emoji}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    gap: 12,
  },
  categories: {
    gap: 8,
  },
  category: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  scroll: {
    maxHeight: 180,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  emoji: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});