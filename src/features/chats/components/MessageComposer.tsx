import React, { useState } from "react";
import EmojiPicker from "./EmojiPicker";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { Message } from "../../../types/chat";
import { useAppTheme } from "../../../hooks/useAppTheme";

interface MessageComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  replyMessage?: Message;
  replySenderName?: string;
  editingMessage?: Message;
  onCancelAction: () => void;
}

export default function MessageComposer({
  value,
  onChangeText,
  onSend,
  replyMessage,
  replySenderName,
  editingMessage,
  onCancelAction,
}: MessageComposerProps) {
  const { colors } = useAppTheme();
  const [showEmojis, setShowEmojis] = useState(false);

function insertEmoji(emoji: string) {
  if (value.length + emoji.length <= 4000) {
    onChangeText(value + emoji);
  }
}

  const canSend = value.trim().length > 0;

  const activeMessage =
    editingMessage ?? replyMessage;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
        },
      ]}
    >
      {activeMessage && (
        <View
          style={[
            styles.actionPreview,
            { backgroundColor: colors.surface },
          ]}
        >
          <Ionicons
            name={
              editingMessage
                ? "create-outline"
                : "arrow-undo-outline"
            }
            size={23}
            color={colors.primary}
          />

          <View style={styles.previewContent}>
            <Text
              style={{
                color: colors.primary,
                fontWeight: "600",
                fontSize: 13,
              }}
            >
              {editingMessage
                ? "Editing message"
                : `Replying to ${replySenderName ?? "message"}`}
            </Text>

            <Text
              numberOfLines={1}
              style={{ color: colors.textSecondary }}
            >
              {activeMessage.content}
            </Text>
          </View>

          <Pressable
            onPress={onCancelAction}
            accessibilityRole="button"
            accessibilityLabel="Cancel message action"
          >
            <Ionicons
              name="close"
              size={22}
              color={colors.textSecondary}
            />
          </Pressable>
        </View>
      )}
{showEmojis && (
  <EmojiPicker onSelect={insertEmoji} />
)}
      <View style={styles.inputRow}>
        <Pressable
  onPress={() => setShowEmojis((previous) => !previous)}
  accessibilityRole="button"
  accessibilityLabel="Toggle emoji picker"
  accessibilityState={{ expanded: showEmojis }}
  style={{
    width: 38,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
  }}
>
  <Ionicons
    name={
      showEmojis
        ? "happy"
        : "happy-outline"
    }
    size={27}
    color={colors.primary}
  />
</Pressable>
        <View
          style={[
            styles.inputContainer,
            { backgroundColor: colors.surface },
          ]}
        >
          <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder={editingMessage ? "Edit message..." : "Message..."}
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { color: colors.text }]}
            multiline
            maxLength={4000}
          />
        </View>

        <Pressable
          onPress={() => {
  onSend();
  setShowEmojis(false);
}}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel={
            editingMessage
              ? "Save edited message"
              : "Send message"
          }
          accessibilityState={{ disabled: !canSend }}
          style={[
            styles.sendButton,
            {
              backgroundColor: canSend
                ? colors.primary
                : colors.surfaceSecondary,
            },
          ]}
        >
          <Ionicons
            name={editingMessage ? "checkmark" : "send"}
            size={22}
            color={
              canSend
                ? "#FFFFFF"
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
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  actionPreview: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    gap: 10,
  },
  previewContent: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
  },
  inputContainer: {
    flex: 1,
    borderRadius: 24,
    paddingHorizontal: 16,
    minHeight: 46,
    justifyContent: "center",
  },
  input: {
    fontSize: 16,
    minHeight: 46,
    maxHeight: 120,
    paddingVertical: 12,
  },
  sendButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
});