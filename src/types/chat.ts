
export type UserStatus =
  | "online"
  | "offline"
  | "away";

export type MessageStatus =
  | "sending"
  | "sent"
  | "delivered"
  | "read"
  | "failed";

export type MessageType =
  | "text"
  | "image"
  | "video"
  | "audio"
  | "file"
  | "system";

export interface User {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  status: UserStatus;
  lastSeen?: string;
}

export interface Reaction {
  userId: string;
  emoji: string;
}


export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: MessageType;
  status: MessageStatus;

  createdAt: string;
  updatedAt?: string;

  replyToId?: string;
  attachmentUrl?: string;
  reactions?: Reaction[];

  editedAt?: string;
  deletedAt?: string;

  forwardedFromId?: string;
}


export interface Conversation {
  id: string;
  type: "direct" | "group";
  name?: string;
  avatar?: string;
  participants: User[];
  lastMessage?: Message;
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  isArchived: boolean;
  updatedAt: string;
}
