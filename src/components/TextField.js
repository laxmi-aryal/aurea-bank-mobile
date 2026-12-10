import * as React from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Fonts, FontSize, Radius, Spacing } from "../theme";

const TextField = React.forwardRef(
  (
    {
      label,
      required = false,
      icon,
      error,
      hint,
      secure = false,
      right,
      style,
      inputStyle,
      onFocus,
      onBlur,
      ...inputProps
    },
    ref
  ) => {
    const [focused, setFocused] = React.useState(false);
    const [hidden, setHidden] = React.useState(secure);

    const borderColor = error
      ? Colors.danger
      : focused
        ? Colors.primary
        : Colors.border;

    return (
      <View style={[styles.wrapper, style]}>
        {label ? (
          <Text style={styles.label}>
            {label}
            {required ? <Text style={styles.required}> *</Text> : null}
          </Text>
        ) : null}

        <View
          style={[
            styles.inputRow,
            { borderColor },
            focused && styles.inputRowFocused,
          ]}
        >
          {icon ? (
            <Ionicons
              name={icon}
              size={18}
              color={focused ? Colors.primary : Colors.textSubtle}
              style={styles.icon}
            />
          ) : null}
          <TextInput
            ref={ref}
            style={[
              styles.input,
              inputProps.multiline && styles.multiline,
              inputStyle,
            ]}
            placeholderTextColor={Colors.placeholder}
            accessibilityLabel={label || inputProps.placeholder}
            autoCapitalize={
              secure || inputProps.keyboardType === "email-address"
                ? "none"
                : undefined
            }
            secureTextEntry={hidden}
            autoCorrect={false}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            {...inputProps}
          />
          {secure ? (
            <Pressable
              onPress={() => setHidden((h) => !h)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={hidden ? "Show password" : "Hide password"}
            >
              <Ionicons
                name={hidden ? "eye-outline" : "eye-off-outline"}
                size={18}
                color={Colors.textSubtle}
              />
            </Pressable>
          ) : null}
          {right}
        </View>

        {error ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {error}
          </Text>
        ) : hint ? (
          <Text style={styles.hint}>{hint}</Text>
        ) : null}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: "stretch",
    gap: Spacing.xs + 2,
  },
  label: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  required: {
    color: Colors.danger,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 52,
    borderWidth: 1,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  inputRowFocused: {
    backgroundColor: Colors.surface,
  },
  icon: {
    marginRight: Spacing.xxs,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: Spacing.md,
    fontFamily: Fonts.regular,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  multiline: {
    minHeight: 92,
    textAlignVertical: "top",
  },
  error: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.xs,
    color: Colors.danger,
  },
  hint: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.xs,
    color: Colors.textSubtle,
  },
});

export default TextField;
