
import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import SearchBar from "../../../components/ui/SearchBar";
import ChatListItem from "../components/ChatListItem";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { useChatStore } from "../../../store/useChatStore";

import {
  getConversationName,
  sortConversations,
} from "../../../utils/chatUtils";

interface ArchivedChatsScreenProps {
  onOpenConversation: (id: string) => void;
}

export default function ArchivedChatsScreen({
  onOpenConversation,
}: ArchivedChatsScreenProps) {
  const { colors } = useAppTheme();

  const conversations = useChatStore(
    (state) => state.conversations
  );

  const currentUser = useChatStore(
    (state) => state.currentUser
  );

  const restoreConversation = useChatStore(
    (state) => state.restoreConversation
  );

  const [search, setSearch] = useState("");

  const archived = sortConversations(
    conversations.filter(
      (conversation) =>
        conversation.isArchived &&
        getConversationName(
          conversation,
          currentUser.id
        )
          .toLowerCase()
          .includes(search.trim().toLowerCase())
    )
  );

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <Text
        style={[
          styles.heading,
          { color: colors.text },
        ]}
      >
        Archived
      </Text>

      <View style={styles.search}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search archived chats"
        />
      </View>

      <FlatList
        data={archived}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <View
            style={[
              styles.row,
              { borderBottomColor: colors.border },
            ]}
          >
            <View style={styles.chat}>
              <ChatListItem
                conversation={item}
                currentUserId={currentUser.id}
                onPress={() =>
                  onOpenConversation(item.id)
                }
              />
            </View>

            <Pressable
              onPress={() =>
                restoreConversation(item.id)
              }
              accessibilityRole="button"
              accessibilityLabel={`Restore ${getConversationName(
                item,
                currentUser.id
              )}`}
              style={styles.restore}
            >
              <Ionicons
                name="arrow-undo-outline"
                size={22}
                color={colors.primary}
              />
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name="archive-outline"
              size={52}
              color={colors.textSecondary}
            />

            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: colors.text,
              }}
            >
              No archived chats found
            </Text>

            <Text
              style={{
                color: colors.textSecondary,
                textAlign: "center",
              }}
            >
              Archived conversations will appear here.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 0,
  },
  heading: {
    fontSize: 30,
    fontWeight: "700",
    padding: 16,
  },
  search: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  chat: {
    flex: 1,
    minWidth: 0,
  },
  restore: {
    padding: 14,
  },
  empty: {
    padding: 32,
    alignItems: "center",
    gap: 12,
  },
});