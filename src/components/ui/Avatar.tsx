
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";
import { Image } from "expo-image";

import { useAppTheme } from "../../hooks/useAppTheme";
import { getInitials } from "../../utils/chatUtils";

interface AvatarProps {
  name: string;
  uri?: string;
  size?: number;
  isOnline?: boolean;
}

export default function Avatar({
  name,
  uri,
  size = 48,
  isOnline = false,
}: AvatarProps) {
  const { colors } = useAppTheme();
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [uri]);

  const indicatorSize = Math.max(12, size * 0.26);

  return (
    <View
      style={{
        width: size,
        height: size,
      }}
      accessibilityLabel={
        isOnline ? `${name}, online` : name
      }
    >
      <View
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: colors.surfaceSecondary,
          },
        ]}
      >
        {uri && !imageFailed ? (
          <Image
            source={{ uri }}
            style={{
              width: size,
              height: size,
            }}
            contentFit="cover"
            transition={150}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <Text
            style={{
              color: colors.text,
              fontSize: size * 0.32,
              fontWeight: "600",
            }}
          >
            {getInitials(name) || "?"}
          </Text>
        )}
      </View>

      {isOnline && (
        <View
          style={[
            styles.indicator,
            {
              width: indicatorSize,
              height: indicatorSize,
              borderRadius: indicatorSize / 2,
              backgroundColor: colors.online,
              borderColor: colors.background,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  indicator: {
    position: "absolute",
    bottom: 0,
    right: 0,
    borderWidth: 2,
  },
});
