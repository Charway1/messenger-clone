
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  View,
  Text,
  Modal,
  FlatList,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";

import Avatar from "../../../components/ui/Avatar";
import ConversationHeader from "../components/ConversationHeader";
import MessageBubble from "../components/MessageBubble";
import MessageComposer from "../components/MessageComposer";

import { useAppTheme } from "../../../hooks/useAppTheme";
import { useChatStore } from "../../../store/useChatStore";
import { Message } from "../../../types/chat";
import ForwardMessageModal from "../components/ForwardMessageModal";
import ConversationSearch from "../components/ConversationSearch";

import {
  getConversationName,
  getConversationAvatar,
} from "../../../utils/chatUtils";

const MESSAGE_GROUP_WINDOW_MS = 5 * 60 * 1000;

function formatChatDate(value: Message["createdAt"]): string {
  return new Date(value).toLocaleDateString();
}

function formatChatTime(value: Message["createdAt"]): string {
  return new Date(value).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function isSameMessageGroup(
  first?: Message,
  second?: Message
): boolean {
  if (!first || !second || first.senderId !== second.senderId) {
    return false;
  }

  return (
    Math.abs(
      new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime()
    ) <= MESSAGE_GROUP_WINDOW_MS
  );
}

function shouldShowTimestamp(
  message: Message,
  previous?: Message
): boolean {
  if (!previous) return true;

  const messageTime = new Date(message.createdAt).getTime();
  const previousTime = new Date(previous.createdAt).getTime();

  return (
    new Date(message.createdAt).toDateString() !==
      new Date(previous.createdAt).toDateString() ||
    messageTime - previousTime > MESSAGE_GROUP_WINDOW_MS
  );
}

interface MessageActionsProps {
  message: Message;
  currentUserId: string;
  onClose: () => void;
  onReact: (emoji: string) => void;
  onReply: () => void;
  onCopy: () => void;
  onEdit: () => void;
  onUnsend: () => void;
  onForward: () => void;
}

function MessageActions({
  message,
  currentUserId,
  onClose,
  onReact,
  onReply,
  onCopy,
  onForward,
  onEdit,
  onUnsend,
}: MessageActionsProps) {
  const { colors } = useAppTheme();
  const isOwnMessage = message.senderId === currentUserId;

  const renderAction = (label: string, onPress: () => void) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      onPress={onPress}
      style={styles.messageActionButton}
    >
      <Text style={{ color: colors.text }}>{label}</Text>
    </Pressable>
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Close message actions"
      onPress={onClose}
      style={styles.messageActionsOverlay}
    >
      <View
        onStartShouldSetResponder={() => true}
        style={[styles.messageActionsPanel, { backgroundColor: colors.surface }]}
      >
        <View style={styles.messageReactionRow}>
          {[
            ["❤️", "❤️"],
            ["😂", "😂"],
            ["😮", "😮"],
            ["😢", "😢"],
            ["👍", "👍"],
          ].map(([label, emoji]) => renderAction(label, () => onReact(emoji)))}
        </View>
        {renderAction("Reply", onReply)}
        {renderAction("Copy", onCopy)}
        {renderAction("Forward", onForward)}
        {isOwnMessage && !message.deletedAt && renderAction("Edit", onEdit)}
        {isOwnMessage && !message.deletedAt && renderAction("Unsend", onUnsend)}
        {renderAction("Close", onClose)}
      </View>
    </Pressable>
  );
}

interface ConversationScreenProps {
  conversationId: string;
  onBack: () => void;
  showBackButton?: boolean;
}

export default function ConversationScreen({
  conversationId,
  onBack,
  showBackButton = true,
}: ConversationScreenProps) {
  const { colors } = useAppTheme();
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);

  const listRef = useRef<FlatList<Message>>(null);
  const nearBottom = useRef(true);

  const [showInfo, setShowInfo] = useState(false);
  const [forwardingId, setForwardingId] =
    useState<string | null>(null);
  const forwardMessage = useChatStore(
    (state) => state.forwardMessage
  );

const [draft, setDraft] = useState("");

const toggleReaction = useChatStore(
  (state) => state.toggleReaction
);

const editMessage = useChatStore(
  (state) => state.editMessage
);

const unsendMessage = useChatStore(
  (state) => state.unsendMessage
);

const [selectedMessageId, setSelectedMessageId] =
  useState<string | null>(null);

const [replyId, setReplyId] =
  useState<string | null>(null);

const [editingId, setEditingId] =
  useState<string | null>(null);

const [feedback, setFeedback] = useState("");

const [confirmUnsendId, setConfirmUnsendId] =
  useState<string | null>(null);
  const [composerValue, setComposerValue] = useState("");

  const currentUser = useChatStore(
    (state: ReturnType<typeof useChatStore.getState>) => state.currentUser
  );

  const allMessages = useChatStore(
    (state: ReturnType<typeof useChatStore.getState>) => state.messages
  );

  const conversation = useChatStore((state: ReturnType<typeof useChatStore.getState>) =>
    state.conversations.find(
      (item: ReturnType<typeof useChatStore.getState>["conversations"][number]) =>
        item.id === conversationId
    )
  );

  const sendMessage = useChatStore(
    (state: ReturnType<typeof useChatStore.getState>) =>
      state.sendMessage
  );

  const markAsRead = useChatStore(
    (state: ReturnType<typeof useChatStore.getState>) =>
      state.markAsRead
  );

  const archiveConversation = useChatStore(
    (state: ReturnType<typeof useChatStore.getState>) =>
      state.archiveConversation
  );

  const messages = useMemo(
    () =>
      allMessages
        .filter(
          (message: Message) =>
            message.conversationId === conversationId
        )
        .sort(
          (a: Message, b: Message): number =>
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
        ),
    [allMessages, conversationId]
  );

const searchMatches = useMemo(() => {
  const query = searchQuery.trim().toLowerCase();

  if (!query) return [];

  return messages.flatMap((message, index) =>
    !message.deletedAt &&
    message.content.toLowerCase().includes(query)
      ? [{ id: message.id, index }]
      : []
  );
}, [messages, searchQuery]);

const safeMatchIndex = Math.min(
  activeMatchIndex,
  Math.max(0, searchMatches.length - 1)
);

const highlightedMessageId =
  searchMatches[safeMatchIndex]?.id;


const messageMap = useMemo(
  () =>
    new Map(
      messages.map((message) => [
        message.id,
        message,
      ])
    ),
  [messages]
);

const selectedMessage = selectedMessageId
  ? messageMap.get(selectedMessageId) ?? null
  : null;

const replyMessage = replyId
  ? messageMap.get(replyId)
  : undefined;

const editingMessage = editingId
  ? messageMap.get(editingId)
  : undefined;

const messageToForward = forwardingId
  ? messageMap.get(forwardingId)
  : undefined;

function getSenderName(message?: Message) {
  if (!message) return "Unknown";

  if (message.senderId === currentUser.id) {
    return "yourself";
  }

  return (
    conversation?.participants.find(
      (user) => user.id === message.senderId
    )?.name ?? "Unknown"
  );
}

useEffect(() => {
  if (!feedback) return;

  const timer = setTimeout(
    () => setFeedback(""),
    2500
  );

  return () => clearTimeout(timer);
}, [feedback]);

  useEffect(() => {
    markAsRead(conversationId);
  }, [conversationId, markAsRead]);


function handleForward() {
  if (
    !selectedMessage ||
    selectedMessage.deletedAt
  ) {
    return;
  }

  setForwardingId(selectedMessage.id);
  setSelectedMessageId(null);
}

function confirmForward(ids: string[]) {
  if (!forwardingId) return;

  const count = forwardMessage(
    forwardingId,
    ids
  );

  setFeedback(
    count > 0
      ? `Forwarded to ${count} conversation${count === 1 ? "" : "s"}`
      : "Unable to forward message"
  );

  setForwardingId(null);
}

 
function handleSend() {
  const content = draft.trim();

  if (!content) return;

  if (editingId) {
    if (!editingMessage || editingMessage.deletedAt) {
      setFeedback("This message cannot be edited.");
      return;
    }

    editMessage(editingId, content);
  } else {
    if (replyId && (!replyMessage || replyMessage.deletedAt)) {
      setFeedback("The original message is unavailable.");
      setReplyId(null);
      return;
    }

    nearBottom.current = true;

    sendMessage(
      conversationId,
      content,
      replyId ?? undefined
    );
  }

  setDraft("");
  setReplyId(null);
  setEditingId(null);
}

function cancelComposerAction() {
  if (editingId) {
    setDraft("");
  }

  setReplyId(null);
  setEditingId(null);
}

function handleReply() {
  if (!selectedMessage) return;

  if (editingId) {
    setDraft("");
  }

  setReplyId(selectedMessage.id);
  setEditingId(null);
  setSelectedMessageId(null);
}

function handleEdit() {
  if (
    !selectedMessage ||
    selectedMessage.senderId !== currentUser.id
  ) {
    return;
  }

  setDraft(selectedMessage.content);
  setEditingId(selectedMessage.id);
  setReplyId(null);
  setSelectedMessageId(null);
}

async function handleCopy() {
  if (!selectedMessage) return;

  try {
    await Clipboard.setStringAsync(
      selectedMessage.content
    );

    setFeedback("Message copied");
  } catch {
    setFeedback("Unable to copy message");
  }

  setSelectedMessageId(null);
}

function handleReaction(emoji: string) {
  if (!selectedMessage) return;

  toggleReaction(selectedMessage.id, emoji);
  setSelectedMessageId(null);
}

function requestUnsend() {
  if (
    !selectedMessage ||
    selectedMessage.senderId !== currentUser.id
  ) {
    return;
  }

  setConfirmUnsendId(selectedMessage.id);
  setSelectedMessageId(null);
}

function confirmUnsend() {
  if (!confirmUnsendId) return;

  unsendMessage(confirmUnsendId);

  if (
    editingId === confirmUnsendId ||
    replyId === confirmUnsendId
  ) {
    cancelComposerAction();
  }

  setConfirmUnsendId(null);
  setFeedback("Message unsent locally");
}
  function handleArchive() {
    archiveConversation(conversationId);
    setShowInfo(false);
    onBack();
  }


function handleSearchChange(value: string) {
  nearBottom.current = false;
  setSearchQuery(value);
  setActiveMatchIndex(0);
}

function closeSearch() {
  setShowSearch(false);
  setSearchQuery("");
  setActiveMatchIndex(0);
}

function navigateSearch(direction: number) {
  if (!searchMatches.length) return;

  setActiveMatchIndex(
    (safeMatchIndex +
      direction +
      searchMatches.length) %
      searchMatches.length
  );
}

useEffect(() => {
  if (!showSearch) return;

  const match = searchMatches[safeMatchIndex];

  if (!match) return;

  nearBottom.current = false;

  listRef.current?.scrollToIndex({
    index: match.index,
    animated: true,
    viewPosition: 0.5,
  });
}, [showSearch, searchMatches, safeMatchIndex]);

  if (!conversation) {
    return (
      <SafeAreaView
        style={[
          styles.empty,
          { backgroundColor: colors.background },
        ]}
      >
        <Text style={{ color: colors.text }}>
          Conversation not found.
        </Text>

        <Pressable
          onPress={onBack}
          accessibilityRole="button"
        >
          <Text style={{ color: colors.primary }}>
            Back to chats
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const name = getConversationName(
    conversation,
    currentUser.id
  );

  const avatar = getConversationAvatar(
    conversation,
    currentUser.id
  );

  const lastMessage = messages[messages.length - 1];

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
      >
        <ConversationHeader
          conversation={conversation}
          currentUserId={currentUser.id}
          onBack={onBack}
          onInfo={() => setShowInfo(true)}
          onSearch={() => setShowSearch(true)}
          showBackButton={showBackButton}
        />

        {showSearch && (
          <ConversationSearch
            query={searchQuery}
            onChangeQuery={handleSearchChange}
            matchCount={searchMatches.length}
            activeIndex={safeMatchIndex}
            onPrevious={() => navigateSearch(-1)}
            onNext={() => navigateSearch(1)}
            onClose={closeSearch}
          />
        )}

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          style={styles.messageList}
          contentContainerStyle={styles.messageContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={({ nativeEvent }) => {
            const {
              contentOffset,
              contentSize,
              layoutMeasurement,
            } = nativeEvent;

            nearBottom.current =
              contentSize.height -
                contentOffset.y -
                layoutMeasurement.height <
              100;
          }}
          onContentSizeChange={() => {
            if (
              !showSearch &&
              nearBottom.current &&
              messages.length > 0
            ) {
              listRef.current?.scrollToEnd({
                animated: false,
              });
            }
          }}
          ListHeaderComponent={
            <View style={styles.introduction}>
              <Avatar
                name={name}
                uri={avatar}
                size={90}
              />

              <Text
                style={[
                  styles.contactName,
                  { color: colors.text },
                ]}
              >
                {name}
              </Text>

              <Text
                style={{
                  color: colors.textSecondary,
                  fontSize: 14,
                  textAlign: "center",
                }}
              >
                {conversation.type === "group"
                  ? "Group conversation"
                  : "Your conversation with " + name}
              </Text>
            </View>
          }
          renderItem={({ item, index }) => {
            const previous = messages[index - 1];
            const next = messages[index + 1];

            const isOwn =
              item.senderId === currentUser.id;

            const sender =
              conversation.participants.find(
                (user: { id: string }) => user.id === item.senderId
              );

            return (
              <View>
                {shouldShowTimestamp(
                  item,
                  previous
                ) && (
                  <Text
                    style={[
                      styles.timestamp,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {formatChatDate(item.createdAt)}
                    {" · "}
                    {formatChatTime(item.createdAt)}
                  </Text>
                )}

                
<MessageBubble
  message={item}
  sender={sender}
  isOwn={isOwn}
  highlighted={
  showSearch &&
  item.id === highlightedMessageId
}
  isFirstInGroup={
    !isSameMessageGroup(previous, item)
  }
  isLastInGroup={
    !isSameMessageGroup(item, next)
  }
  showSenderName={
    conversation.type === "group"
  }
  replyMessage={
    item.replyToId
      ? messageMap.get(item.replyToId)
      : undefined
  }
  replySenderName={
    item.replyToId
      ? getSenderName(
          messageMap.get(item.replyToId)
        )
      : undefined
  }
  onActions={() =>
    setSelectedMessageId(item.id)
  }
/>
              </View>
            );
          }}
          ListFooterComponent={
            lastMessage &&
            lastMessage.senderId === currentUser.id &&
            !lastMessage.deletedAt ? (
              <Text
                style={[
                  styles.messageStatus,
                  { color: colors.textSecondary },
                ]}
              >
                {lastMessage.status === "sent"
                  ? "Sent locally"
                  : lastMessage.status === "read"
                    ? "Read (demo)"
                    : lastMessage.status}
              </Text>
            ) : undefined
          }
        />

       
{!!feedback && (
  <Text
    accessibilityLiveRegion="polite"
    style={{
      color: colors.text,
      backgroundColor: colors.surface,
      textAlign: "center",
      padding: 10,
      fontSize: 13,
    }}
  >
    {feedback}
  </Text>
)}

<MessageComposer
  value={draft}
  onChangeText={setDraft}
  onSend={handleSend}
  replyMessage={replyMessage}
  replySenderName={getSenderName(replyMessage)}
  editingMessage={editingMessage}
  onCancelAction={cancelComposerAction}
/>

{selectedMessage && (
  <MessageActions
    message={selectedMessage}
    currentUserId={currentUser.id}
    onClose={() => setSelectedMessageId(null)}
    onReact={handleReaction}
    onReply={handleReply}
    onCopy={handleCopy}
    onForward={handleForward}
    onEdit={handleEdit}
    onUnsend={requestUnsend}
  />
)}
{messageToForward &&
  !messageToForward.deletedAt && (
    <ForwardMessageModal
      key={messageToForward.id}
      message={messageToForward}
      onClose={() => setForwardingId(null)}
      onForward={confirmForward}
    />
  )}
<Modal
  visible={confirmUnsendId !== null}
  transparent
  animationType="fade"
  onRequestClose={() => setConfirmUnsendId(null)}
>
  <View
    style={{
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "center",
      alignItems: "center",
      padding: 24,
    }}
  >
    <View
      accessibilityViewIsModal
      style={{
        width: "100%",
        maxWidth: 360,
        backgroundColor: colors.background,
        borderRadius: 20,
        padding: 24,
        gap: 16,
      }}
    >
      <Text
        style={{
          color: colors.text,
          fontSize: 20,
          fontWeight: "700",
        }}
      >
        Unsend message?
      </Text>

      <Text
        style={{
          color: colors.textSecondary,
          lineHeight: 22,
        }}
      >
        The message content will be removed from
        this local conversation. This action cannot
        be undone.
      </Text>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "flex-end",
          gap: 20,
        }}
      >
        <Pressable
          onPress={() => setConfirmUnsendId(null)}
          accessibilityRole="button"
        >
          <Text
            style={{
              color: colors.text,
              fontWeight: "600",
              paddingVertical: 10,
            }}
          >
            Cancel
          </Text>
        </Pressable>

        <Pressable
          onPress={confirmUnsend}
          accessibilityRole="button"
        >
          <Text
            style={{
              color: colors.error,
              fontWeight: "700",
              paddingVertical: 10,
            }}
          >
            Unsend
          </Text>
        </Pressable>
      </View>
    </View>
  </View>
</Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 0,
  },

  messageList: {
    flex: 1,
  },

  messageContent: {
    paddingBottom: 20,
  },

  introduction: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 32,
    gap: 10,
  },

  contactName: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },

  timestamp: {
    textAlign: "center",
    fontSize: 11,
    fontWeight: "500",
    marginTop: 20,
    marginBottom: 12,
  },

  messageStatus: {
    textAlign: "right",
    fontSize: 11,
    paddingHorizontal: 16,
    marginTop: 6,
  },

  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  infoOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "rgba(0, 0, 0, 0.35)",
  },

  messageActionsOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "rgba(0, 0, 0, 0.35)",
  },

  messageActionsPanel: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 360,
    borderRadius: 16,
    padding: 12,
    gap: 4,
  },

  messageReactionRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },

  messageActionButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 40,
    paddingHorizontal: 10,
  },

  infoPanel: {
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },

  infoTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
});
