
import { Message } from "../types/chat";

export function formatChatTime(
  timestamp: string
): string {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatChatDate(
  timestamp: string
): string {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) return "";

  const today = new Date();

  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (
    date.toDateString() === today.toDateString()
  ) {
    return "Today";
  }

  if (
    date.toDateString() === yesterday.toDateString()
  ) {
    return "Yesterday";
  }

  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year:
      date.getFullYear() !== today.getFullYear()
        ? "numeric"
        : undefined,
  });
}

export function isSameMessageGroup(
  first?: Message,
  second?: Message
): boolean {
  if (!first || !second) return false;
  if (first.deletedAt || second.deletedAt) {
  return false;
}

  if (
    first.senderId !== second.senderId ||
    first.conversationId !== second.conversationId
  ) {
    return false;
  }

  const firstDate = new Date(first.createdAt);
  const secondDate = new Date(second.createdAt);

  const difference = Math.abs(
    secondDate.getTime() - firstDate.getTime()
  );

  return (
    firstDate.toDateString() ===
      secondDate.toDateString() &&
    difference < 5 * 60_000
  );
}

export function shouldShowTimestamp(
  current: Message,
  previous?: Message
): boolean {
  if (!previous) return true;

  const currentDate = new Date(current.createdAt);
  const previousDate = new Date(previous.createdAt);

  if (
    currentDate.toDateString() !==
    previousDate.toDateString()
  ) {
    return true;
  }

  return (
    currentDate.getTime() -
      previousDate.getTime() >=
    15 * 60_000
  );
}