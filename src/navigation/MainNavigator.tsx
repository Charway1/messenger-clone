
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from "react-native";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

import ChatsScreen from "../features/chats/screens/ChatsScreens";
import ArchivedChatsScreen from "../features/chats/screens/ArchivedChatsScreen";
import PeopleScreen from "../features/people/peopleScreen";
import ProfileScreen from "../features/profile/ProfileScreen";
import ConversationScreen from "../features/chats/screens/ConversationScreen";

import { useAppTheme } from "../hooks/useAppTheme";
import { useChatStore } from "../store/useChatStore";
import { breakpoints } from "../theme/spacing";

import {
  RootStackParamList,
  MainTabParamList,
} from "./types";

const Tab =
  createBottomTabNavigator<MainTabParamList>();

type Props = NativeStackScreenProps<
  RootStackParamList,
  "Main"
>;

const tabIcons: Record<
  keyof MainTabParamList,
  keyof typeof Ionicons.glyphMap
> = {
  Chats: "chatbubbles-outline",
  People: "people-outline",
  Archived: "archive-outline",
  Profile: "person-circle-outline",
};

export default function MainNavigator({
  navigation,
  route,
}: Props) {
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();

  const isDesktop = width >= breakpoints.desktop;

  const selectedId =
    route.params?.conversationId ?? null;

  const markAsRead = useChatStore(
    (state) => state.markAsRead
  );

  const conversations = useChatStore(
    (state) => state.conversations
  );

  const unreadCount = conversations
    .filter((item) => !item.isArchived)
    .reduce(
      (total, item) => total + item.unreadCount,
      0
    );

  function openConversation(id: string) {
    markAsRead(id);

    if (isDesktop) {
      navigation.setParams({
        conversationId: id,
      });
    } else {
      navigation.setParams({
        conversationId: null,
      });

      navigation.navigate("Conversation", {
        conversationId: id,
      });
    }
  }

  function closeConversation() {
    navigation.setParams({
      conversationId: null,
    });
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          flexDirection: isDesktop ? "row" : "column",
        },
      ]}
    >
      <View
        style={[
          isDesktop
            ? styles.desktopSidebar
            : styles.container,

          isDesktop && {
            borderRightWidth: 1,
            borderRightColor: colors.border,
          },
        ]}
      >
        
<Tab.Navigator
  screenOptions={({ route }) => ({
    headerShown: false,

    tabBarPosition: isDesktop
      ? "left"
      : "bottom",

    tabBarVariant: isDesktop
      ? "material"
      : "uikit",

    tabBarLabelPosition: "below-icon",

    tabBarActiveTintColor: colors.primary,

    tabBarInactiveTintColor:
      colors.textSecondary,

    tabBarStyle: {
      backgroundColor: colors.background,
      borderColor: colors.border,
      ...(isDesktop ? { width: 76 } : {}),
    },

    sceneStyle: {
      backgroundColor: colors.background,
    },

    tabBarIcon: ({ color, size }) => (
      <Ionicons
        name={tabIcons[route.name]}
        size={size}
        color={color}
      />
    ),
  })}
>
  <Tab.Screen name="Chats">
    {({ navigation: tabNavigation }) => (
      <ChatsScreen
        onOpenConversation={openConversation}
        onNewConversation={() => tabNavigation.navigate("People")}
      />
    )}
  </Tab.Screen>
  <Tab.Screen name="People">
    {() => (
      <PeopleScreen
        onOpenConversation={openConversation}
        onCreateGroup={() => {}}
      />
    )}
  </Tab.Screen>
  <Tab.Screen name="Archived">
    {() => (
      <ArchivedChatsScreen
        onOpenConversation={openConversation}
      />
    )}
  </Tab.Screen>
  <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
      </View>

      {isDesktop && (
        <View style={styles.container}>
          {selectedId ? (
            <ConversationScreen
              key={selectedId}
              conversationId={selectedId}
              onBack={closeConversation}
              showBackButton={false}
            />
          ) : (
            <View style={styles.empty}>
              <View
                style={[
                  styles.emptyIcon,
                  { backgroundColor: colors.surface },
                ]}
              >
                <Ionicons
                  name="chatbubbles-outline"
                  size={52}
                  color={colors.primary}
                />
              </View>

              <Text
                style={[
                  styles.emptyTitle,
                  { color: colors.text },
                ]}
              >
                Your messages
              </Text>

              <Text
                style={{
                  color: colors.textSecondary,
                  textAlign: "center",
                }}
              >
                Select a conversation to start chatting.
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
  },
  desktopSidebar: {
    width: 440,
    minHeight: 0,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 16,
  },
  emptyIcon: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 26,
    fontWeight: "700",
  },
});