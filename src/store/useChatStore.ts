
import { create } from "zustand";
import {
  persist,
  createJSONStorage,
} from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  User,
  Message,
  Conversation,
} from "../types/chat";

import {
  currentUser,
  mockMessages,
  mockConversations,
  allContacts,
} from "../data/mockChats";

interface ChatState {
  currentUser: User;
  users: User[];
  conversations: Conversation[];
  messages: Message[];
  sendMessage: (conversationId: string, content: string, replyToId?: string) => void;
  toggleReaction: (messageId: string, emoji: string) => void;
  editMessage: (messageId: string, content: string) => void;
  unsendMessage: (messageId: string) => void;
  markAsRead: (conversationId: string) => void;
  togglePin: (conversationId: string) => void;
  toggleMute: (conversationId: string) => void;
  archiveConversation: (conversationId: string) => void;
  resetChats: () => void;
  createDirectConversation: (userId: string) => string | null;
  createGroupConversation: (name: string, participantIds: string[]) => string | null;
  restoreConversation: (conversationId: string) => void;
  forwardMessage: (messageId: string, conversationIds: string[]) => number;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      currentUser,
      users: allContacts,
      conversations: mockConversations,
      messages: mockMessages,

      sendMessage: (conversationId, content, replyToId) => {
  const text = content.trim();

  if (!text || text.length > 4000) return;

  set((state) => {
    const conversation = state.conversations.find(
      (item) => item.id === conversationId
    );

    if (
      !conversation ||
      !conversation.participants.some(
        (user) => user.id === state.currentUser.id
      )
    ) {
      return state;
    }

    const validReply = replyToId
      ? state.messages.find(
          (message) =>
            message.id === replyToId &&
            message.conversationId === conversationId &&
            !message.deletedAt
        )
      : undefined;

    if (replyToId && !validReply) return state;

    const now = new Date().toISOString();

    const message: Message = {
      id: `msg-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 10)}`,

      conversationId,
      senderId: state.currentUser.id,
      content: text,
      type: "text",
      status: "sent",
      createdAt: now,
      replyToId: validReply?.id,
      reactions: [],
    };

    return {
      messages: [...state.messages, message],

      conversations: state.conversations.map(
        (item) =>
          item.id === conversationId
            ? {
                ...item,
                lastMessage: message,
                updatedAt: now,
                isArchived: false,
              }
            : item
      ),
    };
  });
},
      
toggleReaction: (messageId, emoji) =>
  set((state) => {
    const allowedReactions = [
      "❤️", "😂", "😮", "😢", "😡", "👍",
    ];

    if (!allowedReactions.includes(emoji)) {
      return state;
    }

    const target = state.messages.find(
      (message) => message.id === messageId
    );

    if (!target || target.deletedAt) return state;

    const conversation = state.conversations.find(
      (item) => item.id === target.conversationId
    );

    if (
      !conversation?.participants.some(
        (user) => user.id === state.currentUser.id
      )
    ) {
      return state;
    }

    const reactions = target.reactions ?? [];

    const existing = reactions.find(
      (reaction) =>
        reaction.userId === state.currentUser.id
    );

    const remaining = reactions.filter(
      (reaction) =>
        reaction.userId !== state.currentUser.id
    );

    const updatedMessage: Message = {
      ...target,

      reactions:
        existing?.emoji === emoji
          ? remaining
          : [
              ...remaining,
              {
                userId: state.currentUser.id,
                emoji,
              },
            ],
    };

    return {
      messages: state.messages.map((message) =>
        message.id === messageId
          ? updatedMessage
          : message
      ),

      conversations: state.conversations.map(
        (item) =>
          item.lastMessage?.id === messageId
            ? { ...item, lastMessage: updatedMessage }
            : item
      ),
    };
  }),
     
editMessage: (messageId, content) =>
  set((state) => {
    const text = content.trim();

    if (!text || text.length > 4000) return state;

    const target = state.messages.find(
      (message) => message.id === messageId
    );

    if (
      !target ||
      target.deletedAt ||
      target.type !== "text" ||
      target.senderId !== state.currentUser.id ||
      target.content === text
    ) {
      return state;
    }

    const now = new Date().toISOString();

    const updatedMessage: Message = {
      ...target,
      content: text,
      editedAt: now,
      updatedAt: now,
    };

    return {
      messages: state.messages.map((message) =>
        message.id === messageId
          ? updatedMessage
          : message
      ),

      conversations: state.conversations.map(
        (conversation) =>
          conversation.lastMessage?.id === messageId
            ? {
                ...conversation,
                lastMessage: updatedMessage,
              }
            : conversation
      ),
    };
  }),
      
unsendMessage: (messageId) =>
  set((state) => {
    const target = state.messages.find(
      (message) => message.id === messageId
    );

    if (
      !target ||
      target.deletedAt ||
      target.senderId !== state.currentUser.id
    ) {
      return state;
    }

    const now = new Date().toISOString();

    const updatedMessage: Message = {
      ...target,
      content: "",
      deletedAt: now,
      updatedAt: now,
      reactions: [],
      attachmentUrl: undefined,
      replyToId: undefined,
      forwardedFromId: undefined,
    };

    return {
      messages: state.messages.map((message) =>
        message.id === messageId
          ? updatedMessage
          : message
      ),

      conversations: state.conversations.map(
        (conversation) =>
          conversation.lastMessage?.id === messageId
            ? {
                ...conversation,
                lastMessage: updatedMessage,
              }
            : conversation
      ),
    };
  }),
/*
< /CodeBlock>

Keep your existing store methods, including conversation creation, pinning, muting and archiving.

### Message lifecycle

<box border radius="lg" padding={3}>
<svg viewBox="0 0 340 195" width="100%">
<rect x="105" y="5" width="130" height="36" rx="8" fill="#0866FF" fillOpacity=".12" stroke="#0866FF"/>
<text x="170" y="27" fontSize="12" fontWeight="bold" fill="currentColor" textAnchor="middle">Message created</text>
<path d="M170 41 V59 M55 59 H285 M55 59 V78 M170 59 V78 M285 59 V78" stroke="currentColor" strokeOpacity=".5" fill="none"/>
{#each [{x:5,n:"React",c:"#7C3AED"},{x:120,n:"Edit",c:"#16A34A"},{x:235,n:"Reply",c:"#0866FF"}] as p}
<rect x={p.x} y="78" width="100" height="36" rx="7" fill={p.c} fillOpacity=".09" stroke={p.c}/>
<text x={p.x+50} y="100" textAnchor="middle" fontSize="12" fill="currentColor">{p.n}</text>
{/each}
<path d="M55 114 V132 H170 M285 114 V132 H170 M170 114 V150" stroke="currentColor" strokeOpacity=".5" fill="none"/>
<rect x="105" y="150" width="130" height="38" rx="8" fill="#EF4444" fillOpacity=".08" stroke="#EF4444"/>
<text x="170" y="166" fontSize="12" fontWeight="bold" textAnchor="middle" fill="currentColor">Unsend</text>
<text x="170" y="179" fontSize="9" textAnchor="middle" fill="currentColor">Retain message ID</text>
</svg>
</box>

---

## 5. Create the message actions menu

Create **`src/features/chats/components/MessageActions.tsx`**.

This component will display a reaction picker and available actions when the user selects a message.

<CodeBlock language="tsx" editable>
import React from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { Message } from "../../../types/chat";
import { useAppTheme } from "../../../hooks/useAppTheme";

interface MessageActionsProps {
  message: Message | null;
  currentUserId: string;

  onClose: () => void;
  onReact: (emoji: string) => void;
  onReply: () => void;
  onCopy: () => void;
  onEdit: () => void;
  onUnsend: () => void;
}

const reactions = [
  "❤️", "😂", "😮", "😢", "😡", "👍",
];

export default function MessageActions({
  message,
  currentUserId,
  onClose,
  onReact,
  onReply,
  onCopy,
  onEdit,
  onUnsend,
}: MessageActionsProps) {
  const { colors } = useAppTheme();

  if (!message || message.deletedAt) return null;

  const isOwn = message.senderId === currentUserId;

  const currentReaction = message.reactions?.find(
    (reaction) => reaction.userId === currentUserId
  )?.emoji;

  const actions: {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    destructive?: boolean;
  }[] = [
    {
      label: "Reply",
      icon: "arrow-undo-outline",
      onPress: onReply,
    },
    {
      label: "Copy text",
      icon: "copy-outline",
      onPress: onCopy,
    },
  ];

  if (isOwn && message.type === "text") {
    actions.push({
      label: "Edit message",
      icon: "create-outline",
      onPress: onEdit,
    });
  }

  if (isOwn) {
    actions.push({
      label: "Unsend message",
      icon: "trash-outline",
      onPress: onUnsend,
      destructive: true,
    });
  }

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Close message actions"
        />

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
              Message actions
            </Text>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <Ionicons
                name="close"
                size={24}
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

          <View style={styles.reactions}>
            {reactions.map((emoji) => (
              <Pressable
                key={emoji}
                onPress={() => onReact(emoji)}
                accessibilityRole="button"
                accessibilityLabel={`React ${emoji}`}
                accessibilityState={{
                  selected: currentReaction === emoji,
                }}
                style={[
                  styles.reaction,
                  {
                    backgroundColor:
                      currentReaction === emoji
                        ? colors.surfaceSecondary
                        : colors.surface,
                  },
                ]}
              >
                <Text style={{ fontSize: 24 }}>
                  {emoji}
                </Text>
              </Pressable>
            ))}
          </View>

          {actions.map((action) => (
            <Pressable
              key={action.label}
              onPress={action.onPress}
              accessibilityRole="button"
              style={styles.action}
            >
              <Ionicons
                name={action.icon}
                size={23}
                color={
                  action.destructive
                    ? colors.error
                    : colors.primary
                }
              />

              <Text
                style={{
                  fontSize: 16,
                  color: action.destructive
                    ? colors.error
                    : colors.text,
                }}
              >
                {action.label}
              </Text>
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
    padding: 16,
  },
  panel: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 24,
    padding: 16,
    gap: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
  preview: {
    padding: 14,
    borderRadius: 12,
  },
  reactions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 4,
  },
  reaction: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 14,
  },
});
*/
      markAsRead: (conversationId) =>
        set((state) => ({
          conversations: state.conversations.map((conversation) => {
            if (conversation.id !== conversationId) return conversation;

            const lastMessage = conversation.lastMessage;

            return {
              ...conversation,
              unreadCount: 0,
              lastMessage:
                lastMessage && lastMessage.senderId !== state.currentUser.id
                  ? { ...lastMessage, status: "read" as const }
                  : lastMessage,
            };
          }),
          messages: state.messages.map((message) =>
            message.conversationId === conversationId &&
            message.senderId !== state.currentUser.id
              ? { ...message, status: "read" as const }
              : message
          ),
        })),


      togglePin: (conversationId) =>
        set((state) => ({
          conversations: state.conversations.map(
            (conversation) =>
              conversation.id === conversationId
                ? {
                    ...conversation,
                    isPinned: !conversation.isPinned,
                  }
                : conversation
          ),
        })),

      toggleMute: (conversationId) =>
        set((state) => ({
          conversations: state.conversations.map(
            (conversation) =>
              conversation.id === conversationId
                ? {
                    ...conversation,
                    isMuted: !conversation.isMuted,
                  }
                : conversation
          ),
        })),

      archiveConversation: (conversationId) =>
        set((state) => ({
          conversations: state.conversations.map(
            (conversation) =>
              conversation.id === conversationId
                ? {
                    ...conversation,
                    isArchived: !conversation.isArchived,
                  }
                : conversation
          ),
        })),


      resetChats: () =>
        set({
          currentUser,
          users: allContacts,
          conversations: mockConversations,
          messages: mockMessages,
        }),

      createDirectConversation: (userId) => {
        let conversationId: string | null = null;

        set((state) => {
          const user = state.users.find((item) => item.id === userId);
          if (!user || userId === state.currentUser.id) return state;

          const existing = state.conversations.find((conversation) => {
            const participantIds = (
              conversation as Conversation & { participantIds?: string[] }
            ).participantIds;

            return (
              !(conversation as Conversation & { isGroup?: boolean }).isGroup &&
              participantIds?.length === 2 &&
              participantIds.includes(state.currentUser.id) &&
              participantIds.includes(userId)
            );
          });

          if (existing) {
            conversationId = existing.id;
            return state;
          }

          const now = new Date().toISOString();
          const newConversation: Conversation & {
            participantIds: string[];
            isGroup: boolean;
          } = {
            id: `conversation-${Date.now()}-${Math.random()
              .toString(36)
              .slice(2, 10)}`,
            name: user.name,
            type: "direct",
            participants: [state.currentUser, user],
            participantIds: [state.currentUser.id, userId],
            isGroup: false,
            lastMessage: undefined,
            unreadCount: 0,
            isPinned: false,
            isMuted: false,
            isArchived: false,
            updatedAt: now,
          };

          conversationId = newConversation.id;
          return {
            conversations: [...state.conversations, newConversation],
          };
        });

        return conversationId;
      },

      createGroupConversation: (name, participantIds) => {
        const groupName = name.trim();
        if (!groupName) return null;

        let conversationId: string | null = null;

        set((state) => {
          const members = Array.from(
            new Set([state.currentUser.id, ...participantIds])
          ).filter((id) => state.users.some((user) => user.id === id));

          if (members.length < 2) return state;

          const now = new Date().toISOString();
          const newConversation: Conversation & {
            participantIds: string[];
            isGroup: boolean;
          } = {
            id: `conversation-${Date.now()}-${Math.random()
              .toString(36)
              .slice(2, 10)}`,
            name: groupName,
            type: "group",
            participants: members
              .map((id) => state.users.find((user) => user.id === id))
              .filter((user): user is User => user !== undefined),
            participantIds: members,
            isGroup: true,
            lastMessage: undefined,
            unreadCount: 0,
            isPinned: false,
            isMuted: false,
            isArchived: false,
            updatedAt: now,
          };

          conversationId = newConversation.id;
          return {
            conversations: [...state.conversations, newConversation],
          };
        });

        return conversationId;
      },

      forwardMessage: (messageId, conversationIds) => {
        let forwardedCount = 0;

        set((state) => {
          const source = state.messages.find(
            (message) => message.id === messageId && !message.deletedAt
          );

          if (!source) return state;

          const destinations = Array.from(new Set(conversationIds)).filter(
            (id) =>
              id !== source.conversationId &&
              state.conversations.some(
                (conversation) =>
                  conversation.id === id &&
                  conversation.participants.some(
                    (user) => user.id === state.currentUser.id
                  )
              )
          );

          if (destinations.length === 0) return state;

          const now = new Date().toISOString();
          const forwardedMessages = destinations.map((conversationId) => ({
            ...source,
            id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
            conversationId,
            senderId: state.currentUser.id,
            status: "sent" as const,
            createdAt: now,
            updatedAt: now,
            replyToId: undefined,
            forwardedFromId: source.id,
            reactions: [],
          }));

          forwardedCount = forwardedMessages.length;

          return {
            messages: [...state.messages, ...forwardedMessages],
            conversations: state.conversations.map((conversation) => {
              const forwarded = forwardedMessages.find(
                (message) => message.conversationId === conversation.id
              );

              return forwarded
                ? {
                    ...conversation,
                    lastMessage: forwarded,
                    updatedAt: now,
                    isArchived: false,
                  }
                : conversation;
            }),
          };
        });

        return forwardedCount;
      },

      restoreConversation: (conversationId) =>
        set((state) => ({
          conversations: state.conversations.map((conversation) =>
            conversation.id === conversationId
              ? { ...conversation, isArchived: false }
              : conversation
          ),
        })),
    }),

    {
      name: "messenger-chat-storage",
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,

      partialize: (state) => ({
        conversations: state.conversations,
        messages: state.messages,
      }),
    }
  )
);
