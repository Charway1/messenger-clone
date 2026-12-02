
import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  SafeAreaProvider,
  SafeAreaView,
} from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useAppTheme } from "./src/hooks/useAppTheme";
import { useChatStore } from "./src/store/useChatStore";
import { getConversationName } from "./src/utils/chatUtils";

function ChatsScreen({
  onOpenConversation,
}: {
  onOpenConversation: (id: string) => void;
}) {
  const { colors } = useAppTheme();
  const conversations = useChatStore((state) => state.conversations);
  const currentUser = useChatStore((state) => state.currentUser);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={[styles.chatsTitle, { color: colors.text }]}>Chats</Text>
      {conversations.map((conversation) => (
        <Pressable
          key={conversation.id}
          onPress={() => onOpenConversation(conversation.id)}
          accessibilityRole="button"
          style={[styles.chatRow, { borderBottomColor: colors.textSecondary }]}
        >
          <Text style={[styles.chatName, { color: colors.text }]}>
            {getConversationName(conversation, currentUser.id)}
          </Text>
        </Pressable>
      ))}
    </SafeAreaView>
  );
}

function MessengerApp() {
  const { colors, isDark } = useAppTheme();

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const conversations = useChatStore(
    (state) => state.conversations
  );

  const currentUser = useChatStore(
    (state) => state.currentUser
  );

  const markAsRead = useChatStore(
    (state) => state.markAsRead
  );

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedId
  );

  function openConversation(id: string) {
    markAsRead(id);
    setSelectedId(id);
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar style={isDark ? "light" : "dark"} />

      {selectedConversation ? (
        <SafeAreaView style={styles.container}>
          <Pressable
            onPress={() => setSelectedId(null)}
            accessibilityRole="button"
            accessibilityLabel="Back to chats"
            style={styles.backButton}
          >
            <Ionicons
              name="arrow-back"
              size={25}
              color={colors.primary}
            />
            <Text style={{ color: colors.primary }}>
              Back to chats
            </Text>
          </Pressable>

          <View style={styles.placeholder}>
            <Text
              style={{
                fontSize: 24,
                fontWeight: "700",
                color: colors.text,
              }}
            >
              {getConversationName(
                selectedConversation,
                currentUser.id
              )}
            </Text>

            <Text style={{ color: colors.textSecondary }}>
              Conversation successfully selected.
            </Text>

            <Text style={{ color: colors.textSecondary }}>
              {selectedConversation.id}
            </Text>
          </View>
        </SafeAreaView>
      ) : (
        <ChatsScreen
          onOpenConversation={openConversation}
        />
      )}
    </View>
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

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 10,
  },

  chatsTitle: {
    fontSize: 28,
    fontWeight: "700",
    padding: 16,
  },

  chatRow: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },

  chatName: {
    fontSize: 16,
    fontWeight: "600",
  },

  placeholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 12,
  },
});