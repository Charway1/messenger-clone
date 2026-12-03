
export type RootStackParamList = {
  Main: {
    conversationId?: string | null;
  } | undefined;

  Conversation: {
    conversationId: string;
  };

  CreateGroup: undefined;
};

export type MainTabParamList = {
  Chats: undefined;
  People: undefined;
  Archived: undefined;
  Profile: undefined;
};