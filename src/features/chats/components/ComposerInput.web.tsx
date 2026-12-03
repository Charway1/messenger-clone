
import React from "react";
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
  onSend,
  onEscape,
  placeholder,
}: Props) {
  const { colors } = useAppTheme();

  return (
    <textarea
      value={value}
      onChange={(event) =>
        onChangeText(event.target.value)
      }
      placeholder={placeholder}
      aria-label="Type a message"
      maxLength={4000}
      rows={1}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) {
          return;
        }

        if (
          event.key === "Enter" &&
          !event.shiftKey &&
          !event.ctrlKey &&
          !event.altKey &&
          !event.metaKey
        ) {
          event.preventDefault();

          if (value.trim()) {
            onSend();
          }
        }

        if (event.key === "Escape") {
          event.preventDefault();
          onEscape();
        }
      }}
      style={{
        width: "100%",
        boxSizing: "border-box",
        background: "transparent",
        border: "none",
        resize: "none",
        color: colors.text,
        fontFamily: "inherit",
        fontSize: 16,
        lineHeight: "22px",
        minHeight: 46,
        maxHeight: 120,
        padding: "12px 0",
      }}
    />
  );
}