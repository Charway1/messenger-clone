
import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import Avatar from "../../../components/ui/Avatar";
import SearchBar from "../../../components/ui/SearchBar";

import { Message } from "../../../types/chat";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { useChatStore } from "../../../store/useChatStore";

import {
  getConversationName,
  getConversationAvatar,
  sortConversations,
} from "../../../utils/chatUtils";

interface Props {
  message: Message;
  onClose: () => void;
  onForward: (ids: string[]) => void;
}

export default function ForwardMessageModal({
  message,
  onClose,
  onForward,
}: Props) {
  const { colors } = useAppTheme();

  const conversations = useChatStore(
    (state) => state.conversations
  );

  const currentUser = useChatStore(
    (state) => state.currentUser
  );

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] =
    useState<string[]>([]);

  const visibleConversations = sortConversations(
    conversations.filter((conversation) =>
      getConversationName(
        conversation,
        currentUser.id
      )
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
  );

  function toggleSelection(id: string) {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  return (
    <Modal
      visible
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
              Forward message
            </Text>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <Ionicons
                name="close"
                size={25}
                color={colors.text}
              />
            </Pressable>
          </View>

          <View
            style={[
              styles.preview,
              { backgroundColor: colors.surface },
            ]}
          >
            <Text
              numberOfLines={3}
              style={{ color: colors.text }}
            >
              {message.content}
            </Text>
          </View>

          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Search conversations"
          />

          <FlatList
            style={styles.list}
            data={visibleConversations}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const selected =
                selectedIds.includes(item.id);

              const name = getConversationName(
                item,
                currentUser.id
              );

              return (
                <Pressable
                  onPress={() =>
                    toggleSelection(item.id)
                  }
                  accessibilityRole="checkbox"
                  accessibilityState={{
                    checked: selected,
                  }}
                  style={styles.row}
                >
                  <Avatar
                    name={name}
                    uri={getConversationAvatar(
                      item,
                      currentUser.id
                    )}
                    size={46}
                  />

                  <Text
                    style={[
                      styles.name,
                      { color: colors.text },
                    ]}
                  >
                    {name}
                  </Text>

                  <Ionicons
                    name={
                      selected
                        ? "checkmark-circle"
                        : "ellipse-outline"
                    }
                    size={25}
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
                  color: colors.textSecondary,
                  textAlign: "center",
                  padding: 20,
                }}
              >
                No conversations found.
              </Text>
            }
          />

          <Pressable
            disabled={!selectedIds.length}
            onPress={() => onForward(selectedIds)}
            accessibilityRole="button"
            accessibilityState={{
              disabled: !selectedIds.length,
            }}
            style={[
              styles.button,
              {
                backgroundColor: selectedIds.length
                  ? colors.primary
                  : colors.surfaceSecondary,
              },
            ]}
          >
            <Text
              style={{
                color: selectedIds.length
                  ? "#FFFFFF"
                  : colors.textSecondary,
                fontWeight: "600",
              }}
            >
              Forward ({selectedIds.length})
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  panel: {
    width: "100%",
    maxWidth: 460,
    maxHeight: "85%",
    borderRadius: 24,
    padding: 18,
    gap: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
  },
  preview: {
    padding: 14,
    borderRadius: 12,
  },
  list: {
    flexGrow: 0,
    flexShrink: 1,
    maxHeight: 340,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 12,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  button: {
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
});