
import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Avatar from "../../../components/ui/Avatar";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { Conversation } from "../../../types/chat";
import {
  getConversationName,
  getConversationAvatar,
  getOtherParticipant,
  formatMessageTime,
} from "../../../utils/chatUtils";

interface ChatListItemProps {
  conversation: Conversation;
  currentUserId: string;
  onPress: () => void;
}

export default function ChatListItem({
  conversation,
  currentUserId,
  onPress,
}: ChatListItemProps) {
  const { colors } = useAppTheme();

  const name = getConversationName(
    conversation,
    currentUserId
  );

  const avatar = getConversationAvatar(
    conversation,
    currentUserId
  );

  const participant = getOtherParticipant(
    conversation,
    currentUserId
  );

  const unread = conversation.unreadCount > 0;
  const lastMessage = conversation.lastMessage;

  
const preview = !lastMessage
  ? "Start a conversation"
  : lastMessage.deletedAt
    ? lastMessage.senderId === currentUserId
      ? "You unsent a message"
      : "Message unsent"
    : `${
        lastMessage.senderId === currentUserId
          ? "You: "
          : ""
      }${lastMessage.content}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${preview}`}
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: pressed
            ? colors.surface
            : colors.background,
        },
      ]}
    >
      <Avatar
        name={name}
        uri={avatar}
        size={56}
        isOnline={
          conversation.type === "direct" &&
          participant?.status === "online"
        }
      />

      <View style={styles.details}>
        <View style={styles.nameRow}>
          <Text
            numberOfLines={1}
            style={[
              styles.name,
              {
                color: colors.text,
                fontWeight: unread ? "700" : "500",
              },
            ]}
          >
            {name}
          </Text>

          {conversation.isPinned && (
            <Ionicons
              name="pin-outline"
              size={14}
              color={colors.textSecondary}
            />
          )}

          {conversation.isMuted && (
            <Ionicons
              name="notifications-off-outline"
              size={14}
              color={colors.textSecondary}
            />
          )}
        </View>

        <Text
          numberOfLines={1}
          style={{
            fontSize: 14,
            color: unread
              ? colors.text
              : colors.textSecondary,
            fontWeight: unread ? "600" : "400",
          }}
        >
          {preview}
        </Text>
      </View>

      <View style={styles.metadata}>
        <Text
          style={{
            color: colors.textSecondary,
            fontSize: 12,
          }}
        >
          {formatMessageTime(conversation.updatedAt)}
        </Text>

        {unread && (
          <View
            style={[
              styles.unreadBadge,
              { backgroundColor: colors.primary },
            ]}
          >
            <Text style={styles.unreadText}>
              {conversation.unreadCount > 99
                ? "99+"
                : conversation.unreadCount}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    minHeight: 80,
  },

  details: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  name: {
    fontSize: 16,
    flexShrink: 1,
  },

  metadata: {
    alignItems: "flex-end",
    gap: 6,
  },

  unreadBadge: {
    minWidth: 21,
    height: 21,
    paddingHorizontal: 5,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  unreadText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
});