import * as React from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Fonts, FontSize, Radius, Spacing } from "../theme";
import { formatCurrency, formatShortDate } from "../utils/format";
import BankTabs from "./BankTabs";
import Card from "./Card";
import QuickPayMark from "./QuickPayMark";
import Screen from "./Screen";
import ScreenHeader from "./ScreenHeader";

export function BankingScreen({
  navigation,
  title,
  tab,
  children,
  footer,
  right,
  subtitle,
}) {
  return (
    <View style={styles.root}>
      <Screen
        edges={tab ? ["top"] : ["top", "bottom"]}
        contentStyle={styles.content}
        footer={footer}
        header={
          <ScreenHeader
            title={title}
            right={right}
            large={!!tab}
            showBack={!tab}
          />
        }
        headerStyle={styles.header}
        footerStyle={footer ? styles.footer : null}
      >
        {subtitle ? <Text style={styles.intro}>{subtitle}</Text> : null}
        {children}
      </Screen>
      {tab ? <BankTabs navigation={navigation} active={tab} /> : null}
    </View>
  );
}

export function BalanceBanner({
  label = "Available balance",
  amount,
  subtitle,
  prominent = false,
}) {
  return (
    <View style={[styles.balance, prominent && styles.prominentBalance]}>
      <View style={styles.balanceIcon}>
        <Ionicons
          name={prominent ? "school-outline" : "wallet-outline"}
          size={21}
          color={Colors.primary}
        />
      </View>
      <View style={styles.flex}>
        <Text style={[styles.balanceLabel, prominent && styles.darkLabel]}>
          {label}
        </Text>
        <Text
          style={[styles.balanceAmount, prominent && styles.darkAmount]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {formatCurrency(amount)}
        </Text>
        {subtitle ? (
          <Text style={[styles.balanceSub, prominent && styles.darkLabel]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export function SectionHeading({ title, subtitle, action, onAction }) {
  return (
    <View style={styles.heading}>
      <View style={styles.headingRow}>
        <View style={styles.flex}>
          <Text accessibilityRole="header" style={styles.section}>
            {title}
          </Text>
        </View>
        {action && onAction ? (
          <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8}>
            <Text style={bankStyles.link}>{action}</Text>
          </Pressable>
        ) : null}
      </View>
      {subtitle ? <Text style={styles.muted}>{subtitle}</Text> : null}
    </View>
  );
}

export function ChoiceList({ options, selected, onSelect }) {
  const selectable = selected !== undefined;

  return (
    <Card padded={false} style={styles.list}>
      {options.map((item, index) => {
        const active = selected === item.id;
        return (
          <Pressable
            key={item.id}
            accessibilityRole={selectable ? "radio" : "button"}
            accessibilityLabel={item.title}
            accessibilityState={
              selectable
                ? { checked: active, disabled: !!item.disabled }
                : { disabled: !!item.disabled }
            }
            disabled={item.disabled}
            onPress={() => onSelect(item.id)}
            style={({ pressed }) => [
              styles.choice,
              index > 0 && styles.divider,
              active && styles.activeChoice,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.choiceIcon, active && styles.activeChoiceIcon]}>
              {item.brand === "quickpay" || item.id === "QuickPay" ? (
                <QuickPayMark size={32} />
              ) : (
                <Ionicons
                  name={item.icon || "ellipse-outline"}
                  size={21}
                  color={Colors.primary}
                />
              )}
            </View>
            <View style={styles.flex}>
              <Text style={styles.choiceTitle}>{item.title}</Text>
              {item.subtitle ? (
                <Text style={styles.muted}>{item.subtitle}</Text>
              ) : null}
            </View>
            {item.trailing ? (
              <Text
                style={[
                  styles.choiceValue,
                  item.disabled && styles.disabledValue,
                ]}
              >
                {item.trailing}
              </Text>
            ) : null}
            {item.disabled ? (
              <Ionicons
                name="checkmark-circle"
                color={Colors.success}
                size={20}
              />
            ) : (
              <Ionicons
                name={
                  !selectable
                    ? "chevron-forward"
                    : active
                      ? "radio-button-on"
                      : "radio-button-off"
                }
                color={active ? Colors.primary : Colors.textSubtle}
                size={20}
              />
            )}
          </Pressable>
        );
      })}
    </Card>
  );
}

export function ActionGrid({ actions }) {
  return (
    <View style={styles.actionGrid}>
      {actions.map((action) => (
        <Pressable
          key={action.id || action.label}
          accessibilityRole="button"
          accessibilityLabel={action.accessibilityLabel || action.label}
          onPress={action.onPress}
          style={({ pressed }) => [
            styles.actionTile,
            pressed && styles.pressed,
          ]}
        >
          <View
            style={[
              styles.actionIcon,
              action.highlight && styles.highlightIcon,
            ]}
          >
            <Ionicons
              name={
                action.brand === "quickpay" || action.label === "QuickPay"
                  ? "flash-outline"
                  : action.icon
              }
              size={22}
              color={action.highlight ? Colors.textOnDark : Colors.primary}
            />
          </View>
          <Text style={styles.actionLabel} numberOfLines={2}>
            {action.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function SegmentControl({ options, value, onChange, role = "radio" }) {
  return (
    <View style={styles.segments}>
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <Pressable
            key={option.id}
            accessibilityRole={role}
            accessibilityLabel={
              option.accessibilityLabel || option.label || option.title
            }
            accessibilityState={role === "tab" ? { selected } : { checked: selected }}
            onPress={() => onChange(option.id)}
            style={[styles.segment, selected && styles.segmentSelected]}
          >
            <Text
              style={[
                styles.segmentText,
                selected && styles.segmentTextSelected,
              ]}
              numberOfLines={2}
            >
              {option.label || option.title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function AmountField({
  value,
  onChange,
  error,
  presets = [10, 20, 50, 100],
  label = "Amount (€)",
}) {
  const [focused, setFocused] = React.useState(false);

  return (
    <View style={styles.amountGroup}>
      <Text style={styles.amountLabel}>{label}</Text>
      <View
        style={[
          styles.amountInput,
          focused && styles.amountFocus,
          error && styles.amountError,
        ]}
      >
        <Text style={styles.currency}>€</Text>
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChange}
          placeholder="0,00"
          placeholderTextColor={Colors.placeholder}
          keyboardType="decimal-pad"
          maxLength={16}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.amountText}
        />
        <Text style={styles.amountCurrency}>EUR</Text>
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" style={bankStyles.error}>
          {error}
        </Text>
      ) : null}
      {presets.length ? (
        <View style={styles.chips}>
          {presets.map((preset) => {
            const selected = Number(value.replace(",", ".")) === preset;
            return (
              <Pressable
                key={preset}
                accessibilityRole="button"
                accessibilityLabel={formatCurrency(preset)}
                accessibilityState={{ selected }}
                onPress={() => onChange(String(preset))}
                style={[styles.chip, selected && styles.chipSelected]}
              >
                <Text
                  style={[
                    styles.chipText,
                    selected && styles.chipTextSelected,
                  ]}
                >
                  {formatCurrency(preset).replace(",00", "")}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

export function DetailRows({ rows }) {
  return (
    <View>
      {rows.map(([label, value], index) => (
        <View key={label + index} style={[styles.detail, index > 0 && styles.divider]}>
          <Text style={styles.detailLabel}>{label}</Text>
          <Text style={styles.detailValue} selectable>
            {value === "" ? "—" : value ?? "—"}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function ActivityList({ items, empty, onSelect }) {
  if (!items.length) {
    return (
      <View style={styles.empty}>
        <Ionicons name="receipt-outline" size={21} color={Colors.textSubtle} />
        <Text style={[bankStyles.body, styles.emptyText]}>{empty}</Text>
      </View>
    );
  }

  return (
    <Card padded={false} style={styles.list}>
      {items.map((item, index) => {
        const pending = ["Submitted", "Pending"].includes(item.status);
        const cancelled = item.status === "Cancelled";
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            onPress={() => onSelect(item.id)}
            style={({ pressed }) => [
              styles.choice,
              index > 0 && styles.divider,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.choiceIcon, pending && styles.activeChoiceIcon]}>
              <Ionicons
                name={
                  cancelled
                    ? "close-circle-outline"
                    : pending
                      ? "time-outline"
                      : "checkmark-circle-outline"
                }
                size={22}
                color={
                  cancelled
                    ? Colors.textMuted
                    : pending
                      ? Colors.primary
                      : Colors.success
                }
              />
            </View>
            <View style={styles.flex}>
              <Text style={styles.choiceTitle}>{item.subject}</Text>
              <Text style={styles.muted}>
                {item.status} · {formatShortDate(item.date)}
              </Text>
            </View>
            {item.amount != null ? (
              <Text style={styles.choiceValue}>
                {formatCurrency(item.amount)}
              </Text>
            ) : null}
            <Ionicons
              name="chevron-forward"
              color={Colors.textSubtle}
              size={16}
            />
          </Pressable>
        );
      })}
    </Card>
  );
}

export const bankStyles = StyleSheet.create({
  group: { gap: Spacing.lg },
  title: {
    fontFamily: Fonts.bold,
    color: Colors.text,
    fontSize: FontSize.xxl,
    letterSpacing: -0.6,
  },
  body: {
    fontFamily: Fonts.regular,
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  error: {
    fontFamily: Fonts.regular,
    color: Colors.danger,
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  value: {
    fontFamily: Fonts.bold,
    color: Colors.text,
    fontSize: FontSize.xl,
    letterSpacing: -0.3,
  },
  link: {
    fontFamily: Fonts.bold,
    color: Colors.primary,
    fontSize: FontSize.sm,
  },
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    gap: Spacing.lg,
  },
  header: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  intro: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textMuted,
    marginTop: -6,
  },
  heading: {
    gap: 4,
    marginTop: 2,
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  section: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Colors.text,
    letterSpacing: -0.35,
  },
  muted: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 17,
  },
  balance: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 14,
    gap: 12,
  },
  prominentBalance: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.brandBorder,
    padding: Spacing.xl,
  },
  balanceIcon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryTint,
  },
  balanceLabel: {
    fontFamily: Fonts.regular,
    color: Colors.textMuted,
    fontSize: 12,
  },
  balanceSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.textSubtle,
  },
  balanceAmount: {
    fontFamily: Fonts.bold,
    color: Colors.text,
    fontSize: 25,
    letterSpacing: -0.65,
    fontVariant: ["tabular-nums"],
  },
  darkLabel: {
    color: Colors.textMuted,
  },
  darkAmount: {
    color: Colors.primaryDark,
    fontSize: 30,
  },
  list: {
    overflow: "hidden",
  },
  choice: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  choiceIcon: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
  },
  activeChoiceIcon: {
    backgroundColor: Colors.primaryTint,
  },
  activeChoice: {
    backgroundColor: Colors.primaryLight,
  },
  choiceTitle: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.text,
    flexShrink: 1,
    lineHeight: 19,
  },
  choiceValue: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.text,
    flexShrink: 1,
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  disabledValue: {
    color: Colors.textSubtle,
  },
  flex: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  pressed: {
    backgroundColor: Colors.primaryLight,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionGrid: {
    flexDirection: "row",
    gap: 8,
    alignItems: "stretch",
  },
  actionTile: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 2,
    borderRadius: Radius.lg,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryTint,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.brandBorder,
  },
  highlightIcon: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  actionLabel: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    textAlign: "center",
    color: Colors.text,
    lineHeight: 16,
  },
  segments: {
    flexDirection: "row",
    backgroundColor: Colors.primaryTint,
    borderRadius: Radius.md,
    padding: 4,
    gap: 3,
  },
  segment: {
    flex: 1,
    minWidth: 0,
    minHeight: 42,
    borderRadius: Radius.sm,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    paddingVertical: 5,
  },
  segmentSelected: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.brandBorder,
  },
  segmentText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 16,
  },
  segmentTextSelected: {
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  amountGroup: {
    gap: 10,
  },
  amountLabel: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  amountInput: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    minHeight: 76,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    gap: 8,
  },
  amountFocus: {
    borderColor: Colors.primary,
  },
  amountError: {
    borderColor: Colors.danger,
  },
  currency: {
    fontFamily: Fonts.bold,
    fontSize: 28,
    color: Colors.primary,
  },
  amountText: {
    flex: 1,
    minWidth: 0,
    color: Colors.text,
    fontFamily: Fonts.bold,
    fontSize: 29,
    letterSpacing: -0.6,
    paddingVertical: 14,
  },
  amountCurrency: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.textSubtle,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexGrow: 1,
    paddingHorizontal: 12,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
  },
  chipSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryTint,
  },
  chipText: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  chipTextSelected: {
    color: Colors.primary,
  },
  detail: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 12,
    alignItems: "flex-start",
  },
  detailLabel: {
    flex: 1,
    color: Colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  detailValue: {
    flex: 1.5,
    textAlign: "right",
    color: Colors.text,
    fontFamily: Fonts.bold,
    fontSize: 13,
    lineHeight: 19,
    fontVariant: ["tabular-nums"],
  },
  empty: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
  },
  emptyText: {
    flex: 1,
  },
});
