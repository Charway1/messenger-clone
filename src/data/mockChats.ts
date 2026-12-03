
import {
  User,
  Message,
  Conversation,
} from "../types/chat";

export const currentUser: User = {
  id: "user-001",
  name: "Current User",
  username: "currentuser",
  status: "online",
};

export const mockUsers: User[] = [
  {
    id: "user-002",
    name: "Daniel Mensah",
    username: "daniel",
    avatar: "https://i.pravatar.cc/150?img=12",
    status: "online",
  },
  {
    id: "user-003",
    name: "Jessica Brown",
    username: "jessica",
    avatar: "https://i.pravatar.cc/150?img=47",
    status: "online",
  },
  {
    id: "user-004",
    name: "Samuel Ofori",
    username: "samuel",
    avatar: "https://i.pravatar.cc/150?img=11",
    status: "online",
  },
  {
    id: "user-005",
    name: "Amanda Wilson",
    username: "amanda",
    avatar: "https://i.pravatar.cc/150?img=44",
    status: "offline",
  },
  {
    id: "user-006",
    name: "David Arthur",
    username: "david",
    avatar: "https://i.pravatar.cc/150?img=13",
    status: "offline",
  },
];

const minutesAgo = (minutes: number): string =>
  new Date(Date.now() - minutes * 60_000).toISOString();

const previews = [
  "Are we still meeting tomorrow?",
  "That looks amazing!",
  "I'll send it shortly.",
  "Thank you so much.",
  "How have you been?",
];

export const mockMessages: Message[] =
  mockUsers.flatMap((user, index) => {
    const conversationId = `conversation-${index + 1}`;

    return [
      {
        id: `message-${index + 1}-1`,
        conversationId,
        senderId: currentUser.id,
        content: "Hey! How are you doing?",
        type: "text",
        status: "read",
        createdAt: minutesAgo(index * 30 + 20),
      },
      {
        id: `message-${index + 1}-2`,
        conversationId,
        senderId: user.id,
        content: "I'm doing great. How about you?",
        type: "text",
        status: "read",
        createdAt: minutesAgo(index * 30 + 10),
      },
      {
        id: `message-${index + 1}-3`,
        conversationId,
        senderId:
          index === 2 ? currentUser.id : user.id,
        content: previews[index],
        type: "text",
        status: index < 2 ? "delivered" : "read",
        createdAt: minutesAgo(index * 30),
      },
    ];
  });

export const mockConversations: Conversation[] =
  mockUsers.map((user, index) => {
    const id = `conversation-${index + 1}`;

    const messages = mockMessages.filter(
      (message) => message.conversationId === id
    );

    const lastMessage = messages[messages.length - 1];

    return {
      id,
      type: "direct",
      participants: [currentUser, user],
      lastMessage,
      unreadCount: index === 0 ? 1 : index === 1 ? 1 : 0,
      isPinned: false,
      isMuted: false,
      isArchived: false,
      updatedAt: lastMessage.createdAt,
    };
  });


export const additionalContacts: User[] = [
  {
    id: "user-007",
    name: "Kwame Asante",
    username: "kwame",
    status: "online",
  },
  {
    id: "user-008",
    name: "Abigail Taylor",
    username: "abigail",
    status: "offline",
  },
  {
    id: "user-009",
    name: "Joshua Addo",
    username: "joshua",
    status: "online",
  },
  {
    id: "user-010",
    name: "Elizabeth Williams",
    username: "elizabeth",
    status: "away",
  },
];

export const allContacts = [
  ...mockUsers,
  ...additionalContacts,
];