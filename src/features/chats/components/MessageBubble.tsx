
import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import Avatar from "../../../components/ui/Avatar";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { Message, User } from "../../../types/chat";

interface MessageBubbleProps {
  message: Message;
  sender?: User;
  isOwn: boolean;
  isFirstInGroup: boolean;
  isLastInGroup: boolean;
  showSenderName?: boolean;
  replyMessage?: Message;
  replySenderName?: string;
  onActions: () => void;
  highlighted?: boolean;
}

export default function MessageBubble({
  message,
  sender,
  isOwn,
  isFirstInGroup,
  isLastInGroup,
  showSenderName = false,
  replyMessage,
  replySenderName,
  onActions,
  highlighted = false,
}: MessageBubbleProps) {
  const { colors } = useAppTheme();

  const deleted = Boolean(message.deletedAt);

  const reactionCounts = (
    message.reactions ?? []
  ).reduce<Record<string, number>>(
    (counts, reaction) => {
      counts[reaction.emoji] =
        (counts[reaction.emoji] ?? 0) + 1;

      return counts;
    },
    {}
  );

  const radius = {
    borderTopLeftRadius:
      !isOwn && !isFirstInGroup ? 6 : 20,

    borderBottomLeftRadius:
      !isOwn && !isLastInGroup ? 6 : 20,

    borderTopRightRadius:
      isOwn && !isFirstInGroup ? 6 : 20,

    borderBottomRightRadius:
      isOwn && !isLastInGroup ? 6 : 20,
  };

  return (
    <View
      style={[
        styles.row,
        {
          justifyContent: isOwn
            ? "flex-end"
            : "flex-start",

          marginTop: isFirstInGroup ? 10 : 2,
        },
      ]}
    >
      {!isOwn && (
        <View style={styles.avatarSpace}>
          {isLastInGroup && (
            <Avatar
              name={sender?.name ?? "Unknown"}
              uri={sender?.avatar}
              size={28}
            />
          )}
        </View>
      )}

      <View
        style={[
          styles.messageContainer,
          {
            alignItems: isOwn
              ? "flex-end"
              : "flex-start",
          },
        ]}
      >
        {!isOwn &&
          showSenderName &&
          isFirstInGroup && (
            <Text
              style={[
                styles.label,
                { color: colors.textSecondary },
              ]}
            >
              {sender?.name ?? "Unknown"}
            </Text>
          )}

        {!!message.editedAt && !deleted && (
          <Text
            style={[
              styles.label,
              { color: colors.primary },
            ]}
          >
            Edited
          </Text>
        )}

{!!message.forwardedFromId && !deleted && (
  <Text
    style={[
      styles.label,
      {
        color: colors.textSecondary,
        fontStyle: "italic",
      },
    ]}
  >
    ↪ Forwarded
  </Text>
)}
        <Pressable
          onPress={onActions}
          onLongPress={onActions}
          disabled={deleted}
          accessibilityRole="button"
          accessibilityLabel={
            deleted
              ? "Message unsent"
              : `Message: ${message.content}. Open actions`
          }
          style={[
            styles.bubble,
            radius,
            {
              backgroundColor: deleted
                ? colors.background
                : isOwn
                  ? colors.sentMessage
                  : colors.receivedMessage,
              borderWidth: highlighted
                ? 2
                : deleted
                  ? 1
                  : 0,
              borderColor: highlighted
                ? colors.warning
                : colors.border,
            },
          ]}
        >
          {!!message.replyToId && !deleted && (
            <View
              style={[
                styles.replyPreview,
                {
                  backgroundColor: isOwn
                    ? "rgba(255,255,255,0.18)"
                    : colors.surfaceSecondary,
                },
              ]}
            >
              <Text
                style={{
                  color: isOwn
                    ? "#FFFFFF"
                    : colors.textSecondary,
                  fontSize: 11,
                  fontWeight: "600",
                }}
              >
                {replySenderName ?? "Original message"}
              </Text>

              <Text
                numberOfLines={2}
                style={{
                  color: isOwn
                    ? "#FFFFFF"
                    : colors.text,
                  fontSize: 13,
                }}
              >
                {!replyMessage
                  ? "Message unavailable"
                  : replyMessage.deletedAt
                    ? "Message unsent"
                    : replyMessage.content}
              </Text>
            </View>
          )}

          <Text
            style={[
              styles.messageText,
              {
                color: deleted
                  ? colors.textSecondary
                  : isOwn
                    ? colors.sentMessageText
                    : colors.receivedMessageText,

                fontStyle: deleted
                  ? "italic"
                  : "normal",
              },
            ]}
          >
            {deleted
              ? isOwn
                ? "You unsent a message"
                : "This message was unsent"
              : message.content}
          </Text>
        </Pressable>

        {!deleted &&
          Object.keys(reactionCounts).length > 0 && (
            <Pressable
              onPress={onActions}
              accessibilityRole="button"
              accessibilityLabel="View message reactions"
              style={[
                styles.reactionBadge,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              {Object.entries(reactionCounts).map(
                ([emoji, count]) => (
                  <Text
                    key={emoji}
                    style={{ color: colors.text }}
                  >
                    {emoji}
                    {count > 1 ? ` ${count}` : ""}
                  </Text>
                )
              )}
            </Pressable>
          )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    gap: 8,
  },
  avatarSpace: {
    width: 28,
    justifyContent: "flex-end",
  },
  messageContainer: {
    maxWidth: "78%",
    minWidth: 0,
  },
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    minWidth: 36,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 21,
    flexShrink: 1,
  },
  label: {
    fontSize: 11,
    marginBottom: 4,
    marginHorizontal: 8,
  },
  replyPreview: {
    padding: 9,
    borderRadius: 9,
    marginBottom: 8,
    gap: 3,
  },
  reactionBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 7,
    paddingVertical: 3,
    marginTop: 3,
    gap: 3,
  },
});