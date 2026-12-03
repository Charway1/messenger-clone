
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

import Avatar from "../../components/ui/Avatar";
import SearchBar from "../../components/ui/SearchBar";
import { useAppTheme } from "../../hooks/useAppTheme";
import { useChatStore } from "../../store/useChatStore";

interface PeopleScreenProps {
  onOpenConversation: (id: string) => void;
  onCreateGroup: () => void;
}

export default function PeopleScreen({
  onOpenConversation,
  onCreateGroup,
}: PeopleScreenProps) {
  const { colors } = useAppTheme();

  const users = useChatStore((state) => state.users);

  const createDirectConversation = useChatStore(
    (state) => state.createDirectConversation
  );

  const [search, setSearch] = useState("");
  const [onlineOnly, setOnlineOnly] = useState(false);

  const query = search.trim().toLowerCase();

  const visibleUsers = users
    .filter((user) => {
      if (onlineOnly && user.status !== "online") {
        return false;
      }

      return (
        user.name.toLowerCase().includes(query) ||
        user.username.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  function openChat(userId: string) {
    const id = createDirectConversation(userId);

    if (id) {
      onOpenConversation(id);
    }
  }

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <View style={styles.header}>
        <Text
          style={[
            styles.heading,
            { color: colors.text },
          ]}
        >
          People
        </Text>

        <Pressable
          onPress={onCreateGroup}
          accessibilityRole="button"
          accessibilityLabel="Create group"
          style={[
            styles.iconButton,
            { backgroundColor: colors.surface },
          ]}
        >
          <Ionicons
            name="people-outline"
            size={23}
            color={colors.primary}
          />
        </Pressable>
      </View>

      <View style={styles.search}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search people"
        />
      </View>

      <View style={styles.filters}>
        {[
          { label: "All contacts", active: false },
          { label: "Active now", active: true },
        ].map((item) => (
          <Pressable
            key={item.label}
            onPress={() => setOnlineOnly(item.active)}
            accessibilityRole="button"
            accessibilityState={{
              selected: onlineOnly === item.active,
            }}
            style={[
              styles.filter,
              {
                backgroundColor:
                  onlineOnly === item.active
                    ? colors.primary
                    : colors.surface,
              },
            ]}
          >
            <Text
              style={{
                color:
                  onlineOnly === item.active
                    ? "#FFFFFF"
                    : colors.text,
                fontWeight: "600",
              }}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={visibleUsers}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <Pressable
            onPress={() => openChat(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`Message ${item.name}`}
            style={styles.contact}
          >
            <Avatar
              name={item.name}
              uri={item.avatar}
              size={54}
              isOnline={item.status === "online"}
            />

            <View style={styles.details}>
              <Text
                style={[
                  styles.name,
                  { color: colors.text },
                ]}
              >
                {item.name}
              </Text>

              <Text
                style={{
                  color:
                    item.status === "online"
                      ? colors.success
                      : colors.textSecondary,
                  fontSize: 13,
                }}
              >
                {item.status === "online"
                  ? "Active now"
                  : item.status === "away"
                    ? "Away"
                    : "Offline"}
              </Text>
            </View>

            <Ionicons
              name="chatbubble-outline"
              size={23}
              color={colors.primary}
            />
          </Pressable>
        )}
        ListEmptyComponent={
          <Text
            style={[
              styles.empty,
              { color: colors.textSecondary },
            ]}
          >
            No contacts found.
          </Text>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  heading: {
    fontSize: 30,
    fontWeight: "700",
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  search: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  filters: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  filter: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
  },
  contact: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  details: {
    flex: 1,
    gap: 5,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
  },
  empty: {
    textAlign: "center",
    padding: 32,
  },
});