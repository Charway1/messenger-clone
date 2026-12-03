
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
} from "../../../utils/chatUtils";

interface ConversationHeaderProps {
  conversation: Conversation;
  currentUserId: string;
  onBack: () => void;
  onInfo: () => void;
  onSearch: () => void;
  showBackButton?: boolean;
}

export default function ConversationHeader({
  conversation,
  currentUserId,
  onBack,
  onInfo,
  onSearch,
  showBackButton = true,
}: ConversationHeaderProps) {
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

  const isOnline =
    conversation.type === "direct" &&
    participant?.status === "online";

  const subtitle =
    conversation.type === "group"
      ? `${conversation.participants.length} members`
      : isOnline
        ? "Active now"
        : participant?.status === "away"
          ? "Away"
          : "Offline";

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
      {showBackButton && (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Back to chats"
          style={styles.iconButton}
        >
          <Ionicons
            name="arrow-back"
            size={25}
            color={colors.primary}
          />
        </Pressable>
      )}

      <Pressable
        onPress={onInfo}
        accessibilityRole="button"
        accessibilityLabel={`Details for ${name}`}
        style={styles.profile}
      >
        <Avatar
          name={name}
          uri={avatar}
          size={44}
          isOnline={isOnline}
        />

        <View style={styles.details}>
          <Text
            numberOfLines={1}
            style={[
              styles.name,
              { color: colors.text },
            ]}
          >
            {name}
          </Text>

          <Text
            numberOfLines={1}
            style={{
              fontSize: 12,
              color: isOnline
                ? colors.success
                : colors.textSecondary,
            }}
          >
            {subtitle}
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={onInfo}
        accessibilityRole="button"
        accessibilityLabel="Conversation information"
        style={styles.iconButton}
      >
        <Ionicons
          name="information-circle-outline"
          size={26}
          color={colors.primary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 8,
    minHeight: 68,
  },

  iconButton: {
    width: 40,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  profile: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  details: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },

  name: {
    fontSize: 17,
    fontWeight: "600",
  },
});