
import React from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Avatar from "../../../components/ui/Avatar";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { useChatStore } from "../../../store/useChatStore";
import { Conversation } from "../../../types/chat";

import {
  getConversationName,
  getConversationAvatar,
} from "../../../utils/chatUtils";

interface ConversationInfoProps {
  visible: boolean;
  conversation: Conversation;
  currentUserId: string;
  onClose: () => void;
  onArchive: () => void;
}

export default function ConversationInfo({
  visible,
  conversation,
  currentUserId,
  onClose,
  onArchive,
}: ConversationInfoProps) {
  const { colors } = useAppTheme();

  const togglePin = useChatStore(
    (state) => state.togglePin
  );

  const toggleMute = useChatStore(
    (state) => state.toggleMute
  );

  const name = getConversationName(
    conversation,
    currentUserId
  );

  const avatar = getConversationAvatar(
    conversation,
    currentUserId
  );

  const actions: {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
  }[] = [
    {
      label: conversation.isPinned
        ? "Unpin conversation"
        : "Pin conversation",
      icon: "pin-outline",
      onPress: () => togglePin(conversation.id),
    },
    {
      label: conversation.isMuted
        ? "Unmute conversation"
        : "Mute conversation",
      icon: conversation.isMuted
        ? "notifications-outline"
        : "notifications-off-outline",
      onPress: () => toggleMute(conversation.id),
    },
    {
      label: conversation.isArchived
  ? "Restore conversation"
  : "Archive conversation",
      icon: "archive-outline",
      onPress: onArchive,
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          accessibilityViewIsModal
          style={[
            styles.panel,
            { backgroundColor: colors.background },
          ]}
        >
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                { color: colors.text },
              ]}
            >
              Conversation details
            </Text>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close details"
              hitSlop={10}
            >
              <Ionicons
                name="close"
                size={26}
                color={colors.text}
              />
            </Pressable>
          </View>

          <View style={styles.profile}>
            <Avatar
              name={name}
              uri={avatar}
              size={84}
            />

            <Text
              style={[
                styles.profileName,
                { color: colors.text },
              ]}
            >
              {name}
            </Text>
          </View>

          {actions.map((action) => (
            <Pressable
              key={action.icon}
              onPress={action.onPress}
              accessibilityRole="button"
              style={[
                styles.action,
                { backgroundColor: colors.surface },
              ]}
            >
              <Ionicons
                name={action.icon}
                size={23}
                color={colors.primary}
              />

              <Text
                style={[
                  styles.actionLabel,
                  { color: colors.text },
                ]}
              >
                {action.label}
              </Text>

              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textSecondary}
              />
            </Pressable>
          ))}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },

  panel: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 24,
    padding: 20,
    gap: 12,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
  },

  profile: {
    alignItems: "center",
    paddingVertical: 20,
    gap: 12,
  },

  profileName: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },

  action: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },

  actionLabel: {
    flex: 1,
    fontSize: 15,
  },
});