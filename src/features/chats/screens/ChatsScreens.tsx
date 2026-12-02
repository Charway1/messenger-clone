
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ScrollView,
  Pressable,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import Avatar from "../../../components/ui/Avatar";
import SearchBar from "../../../components/ui/SearchBar";
import ChatListItem from "../components/ChatListItem";

import { useAppTheme } from "../../../hooks/useAppTheme";
import { useChatStore } from "../../../store/useChatStore";

import {
  getConversationName,
  sortConversations,
} from "../../../utils/chatUtils";

type ChatFilter = "all" | "unread" | "groups";

interface ChatsScreenProps {
  onOpenConversation: (id: string) => void;
}

const filters: {
  label: string;
  value: ChatFilter;
}[] = [
  { label: "All chats", value: "all" },
  { label: "Unread", value: "unread" },
  { label: "Groups", value: "groups" },
];

export default function ChatsScreen({
  onOpenConversation,
}: ChatsScreenProps) {
  const { colors, isDark, setMode } = useAppTheme();

  const currentUser = useChatStore(
    (state) => state.currentUser
  );

  const users = useChatStore((state) => state.users);

  const conversations = useChatStore(
    (state) => state.conversations
  );

  const [search, setSearch] = useState("");
  const [filter, setFilter] =
    useState<ChatFilter>("all");

  const onlineUsers = users.filter(
    (user) => user.status === "online"
  );

  const visibleConversations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sortConversations(
      conversations.filter((conversation) => {
        if (conversation.isArchived) return false;

        if (
          filter === "unread" &&
          conversation.unreadCount === 0
        ) {
          return false;
        }

        if (
          filter === "groups" &&
          conversation.type !== "group"
        ) {
          return false;
        }

        const name = getConversationName(
          conversation,
          currentUser.id
        ).toLowerCase();

        const message =
          conversation.lastMessage?.content.toLowerCase() ||
          "";

        return (
          name.includes(query) ||
          message.includes(query)
        );
      })
    );
  }, [conversations, search, filter, currentUser.id]);

  function openUserConversation(userId: string) {
    const conversation = conversations.find(
      (item) =>
        item.type === "direct" &&
        !item.isArchived &&
        item.participants.some(
          (user) => user.id === userId
        )
    );

    if (conversation) {
      onOpenConversation(conversation.id);
    }
  }

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <View style={styles.header}>
        <Avatar
          name={currentUser.name}
          uri={currentUser.avatar}
          size={38}
        />

        <Text
          style={[
            styles.heading,
            { color: colors.text },
          ]}
        >
          Chats
        </Text>

        <Pressable
          onPress={() =>
            setMode(isDark ? "light" : "dark")
          }
          accessibilityRole="button"
          accessibilityLabel="Toggle appearance"
          style={[
            styles.iconButton,
            { backgroundColor: colors.surface },
          ]}
        >
          <Ionicons
            name={isDark ? "sunny-outline" : "moon-outline"}
            size={21}
            color={colors.text}
          />
        </Pressable>
      </View>

      <View style={styles.searchContainer}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search conversations"
        />
      </View>

      <FlatList
        data={visibleConversations}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {!search.trim() && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.activeUsers}
              >
                {onlineUsers.map((user) => (
                  <Pressable
                    key={user.id}
                    onPress={() =>
                      openUserConversation(user.id)
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`Chat with ${user.name}`}
                    style={styles.activeUser}
                  >
                    <Avatar
                      name={user.name}
                      uri={user.avatar}
                      size={60}
                      isOnline
                    />

                    <Text
                      numberOfLines={1}
                      style={{
                        color: colors.textSecondary,
                        fontSize: 12,
                      }}
                    >
                      {user.name.split(" ")[0]}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}

            <View style={styles.filters}>
              {filters.map((item) => {
                const selected = filter === item.value;

                return (
                  <Pressable
                    key={item.value}
                    onPress={() => setFilter(item.value)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={[
                      styles.filterButton,
                      {
                        backgroundColor: selected
                          ? colors.primary
                          : colors.surface,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: selected
                          ? "#FFFFFF"
                          : colors.text,
                        fontWeight: "600",
                        fontSize: 13,
                      }}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <ChatListItem
            conversation={item}
            currentUserId={currentUser.id}
            onPress={() => onOpenConversation(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name="chatbubbles-outline"
              size={48}
              color={colors.textSecondary}
            />

            <Text
              style={{
                color: colors.text,
                fontSize: 17,
                fontWeight: "600",
              }}
            >
              No conversations found
            </Text>

            <Text
              style={{
                color: colors.textSecondary,
                textAlign: "center",
              }}
            >
              Try another search or chat filter.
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
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },

  heading: {
    flex: 1,
    fontSize: 30,
    fontWeight: "700",
  },

  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },

  activeUsers: {
    paddingHorizontal: 16,
    paddingVertical: 18,
    gap: 16,
  },

  activeUser: {
    width: 70,
    alignItems: "center",
    gap: 7,
  },

  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },

  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
  },

  empty: {
    padding: 32,
    alignItems: "center",
    gap: 12,
  },
});