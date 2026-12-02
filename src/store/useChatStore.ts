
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
  mockUsers,
  mockMessages,
  mockConversations,
} from "../data/mockChats";

interface ChatState {
  currentUser: User;
  users: User[];
  conversations: Conversation[];
  messages: Message[];

  sendMessage: (
    conversationId: string,
    content: string
  ) => void;

  markAsRead: (conversationId: string) => void;

  togglePin: (conversationId: string) => void;

  toggleMute: (conversationId: string) => void;

  archiveConversation: (
    conversationId: string
  ) => void;

  resetChats: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      currentUser,
      users: mockUsers,
      conversations: mockConversations,
      messages: mockMessages,

      sendMessage: (conversationId, content) => {
        const text = content.trim();

        if (!text) return;

        set((state) => {
          const exists = state.conversations.some(
            (conversation) =>
              conversation.id === conversationId
          );

          if (!exists) return state;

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
          };

          return {
            messages: [...state.messages, message],

            conversations: state.conversations.map(
              (conversation) =>
                conversation.id === conversationId
                  ? {
                      ...conversation,
                      lastMessage: message,
                      updatedAt: now,
                    }
                  : conversation
            ),
          };
        });
      },

      markAsRead: (conversationId) =>
        set((state) => ({
          conversations: state.conversations.map(
            (conversation) =>
              conversation.id === conversationId
                ? { ...conversation, unreadCount: 0 }
                : conversation
          ),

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
          users: mockUsers,
          conversations: mockConversations,
          messages: mockMessages,
        }),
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
