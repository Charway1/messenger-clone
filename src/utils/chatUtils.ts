
import {
  Conversation,
  User,
} from "../types/chat";

export function getOtherParticipant(
  conversation: Conversation,
  currentUserId: string
): User | undefined {
  return conversation.participants.find(
    (user) => user.id !== currentUserId
  );
}

export function getConversationName(
  conversation: Conversation,
  currentUserId: string
): string {
  if (conversation.name) {
    return conversation.name;
  }

  if (conversation.type === "group") {
    return (
      conversation.participants
        .filter((user) => user.id !== currentUserId)
        .map((user) => user.name)
        .join(", ") || "Group chat"
    );
  }

  return (
    getOtherParticipant(
      conversation,
      currentUserId
    )?.name || "Unknown user"
  );
}

export function getConversationAvatar(
  conversation: Conversation,
  currentUserId: string
): string | undefined {
  return (
    conversation.avatar ||
    getOtherParticipant(
      conversation,
      currentUserId
    )?.avatar
  );
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export function formatMessageTime(
  timestamp: string
): string {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();

  const minutes = Math.max(
    0,
    Math.floor(
      (now.getTime() - date.getTime()) / 60_000
    )
  );

  if (minutes < 1) return "Now";
  if (minutes < 60) return `${minutes}m`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h`;

  const days = Math.floor(hours / 24);

  if (days < 7) return `${days}d`;

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function sortConversations(
  conversations: Conversation[]
): Conversation[] {
  return [...conversations].sort((a, b) => {
    if (a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1;
    }

    return (
      new Date(b.updatedAt).getTime() -
      new Date(a.updatedAt).getTime()
    );
  });
}
