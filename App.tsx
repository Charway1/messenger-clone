
import React from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import RootNavigator from "./src/navigation/RootNavigator";
import { useAppTheme } from "./src/hooks/useAppTheme";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function MessengerApp() {
  const { isDark } = useAppTheme();

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <RootNavigator />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <MessengerApp />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}