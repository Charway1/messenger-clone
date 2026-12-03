
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import Avatar from "../../../components/ui/Avatar";
import SearchBar from "../../../components/ui/SearchBar";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { useChatStore } from "../../../store/useChatStore";

interface CreateGroupScreenProps {
  onBack: () => void;
  onCreated: (id: string) => void;
}

export default function CreateGroupScreen({
  onBack,
  onCreated,
}: CreateGroupScreenProps) {
  const { colors } = useAppTheme();

  const users = useChatStore((state) => state.users);

  const createGroup = useChatStore(
    (state) => state.createGroupConversation
  );

  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  const canCreate =
    name.trim().length > 0 &&
    selectedIds.length >= 2;

  const visibleUsers = users.filter((user) =>
    `${user.name} ${user.username}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  function toggleUser(id: string) {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );

    setError("");
  }

  function handleCreate() {
    if (!canCreate) return;

    const id = createGroup(name, selectedIds);

    if (id) {
      onCreated(id);
    } else {
      setError("Unable to create group. Check your selections.");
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
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color={colors.primary}
          />
        </Pressable>

        <Text
          style={[
            styles.heading,
            { color: colors.text },
          ]}
        >
          New group
        </Text>

        <Pressable
          onPress={handleCreate}
          disabled={!canCreate}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canCreate }}
        >
          <Text
            style={{
              color: canCreate
                ? colors.primary
                : colors.textSecondary,
              fontWeight: "700",
            }}
          >
            Create
          </Text>
        </Pressable>
      </View>

      <View style={styles.form}>
        <Text
          style={{
            color: colors.text,
            fontWeight: "600",
          }}
        >
          Group name
        </Text>

        <TextInput
          value={name}
          onChangeText={(value) => {
            setName(value);
            setError("");
          }}
          maxLength={80}
          placeholder="Enter group name"
          placeholderTextColor={colors.textSecondary}
          accessibilityLabel="Group name"
          style={[
            styles.nameInput,
            {
              backgroundColor: colors.surface,
              color: colors.text,
            },
          ]}
        />

        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search contacts"
        />

        <Text style={{ color: colors.textSecondary }}>
          {selectedIds.length} selected · Minimum 2
        </Text>

        {!!error && (
          <Text style={{ color: colors.error }}>
            {error}
          </Text>
        )}
      </View>

      <FlatList
        data={visibleUsers}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          const selected = selectedIds.includes(item.id);

          return (
            <Pressable
              onPress={() => toggleUser(item.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              style={styles.contact}
            >
              <Avatar
                name={item.name}
                uri={item.avatar}
                size={48}
              />

              <Text
                style={[
                  styles.contactName,
                  { color: colors.text },
                ]}
              >
                {item.name}
              </Text>

              <Ionicons
                name={
                  selected
                    ? "checkmark-circle"
                    : "ellipse-outline"
                }
                size={26}
                color={
                  selected
                    ? colors.primary
                    : colors.textSecondary
                }
              />
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <Text
            style={{
              padding: 24,
              textAlign: "center",
              color: colors.textSecondary,
            }}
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
    padding: 16,
    gap: 16,
  },
  heading: {
    flex: 1,
    fontSize: 23,
    fontWeight: "700",
  },
  form: {
    padding: 16,
    gap: 12,
  },
  nameInput: {
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
  },
  contact: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  contactName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
});