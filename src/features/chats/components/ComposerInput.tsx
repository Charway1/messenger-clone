
import React from "react";
import {
  TextInput,
  StyleSheet,
} from "react-native";

import { useAppTheme } from "../../../hooks/useAppTheme";

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onEscape: () => void;
  placeholder: string;
}

export default function ComposerInput({
  value,
  onChangeText,
  placeholder,
}: Props) {
  const { colors } = useAppTheme();

  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textSecondary}
      accessibilityLabel="Type a message"
      multiline
      maxLength={4000}
      style={[
        styles.input,
        { color: colors.text },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    fontSize: 16,
    minHeight: 46,
    maxHeight: 120,
    paddingVertical: 12,
  },
});