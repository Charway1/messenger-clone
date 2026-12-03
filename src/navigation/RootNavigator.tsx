
import React from "react";
import { useWindowDimensions } from "react-native";

import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";

import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";

import MainNavigator from "./MainNavigator";

import ConversationScreen from "../features/chats/screens/ConversationScreen";
import CreateGroupScreen from "../features/chats/screens/createGroupScreen";

import { useAppTheme } from "../hooks/useAppTheme";
import { breakpoints } from "../theme/spacing";
import { RootStackParamList } from "./types";

const Stack =
  createNativeStackNavigator<RootStackParamList>();

function ConversationRoute({
  route,
  navigation,
}: NativeStackScreenProps<
  RootStackParamList,
  "Conversation"
>) {
  return (
    <ConversationScreen
      conversationId={route.params.conversationId}
      onBack={() => navigation.goBack()}
    />
  );
}

function CreateGroupRoute({
  navigation,
}: NativeStackScreenProps<
  RootStackParamList,
  "CreateGroup"
>) {
  const { width } = useWindowDimensions();

  function handleCreated(id: string) {
    if (width >= breakpoints.desktop) {
      navigation.popTo("Main", {
        conversationId: id,
      });
    } else {
      navigation.replace("Conversation", {
        conversationId: id,
      });
    }
  }

  return (
    <CreateGroupScreen
      onBack={() => navigation.goBack()}
      onCreated={handleCreated}
    />
  );
}

export default function RootNavigator() {
  const { colors, isDark } = useAppTheme();

  const baseTheme = isDark
    ? DarkTheme
    : DefaultTheme;

  const navigationTheme = {
    ...baseTheme,

    colors: {
      ...baseTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      border: colors.border,
      notification: colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName="Main"
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen
          name="Main"
          component={MainNavigator}
        />

        <Stack.Screen
          name="Conversation"
          component={ConversationRoute}
        />

        <Stack.Screen
          name="CreateGroup"
          component={CreateGroupRoute}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}