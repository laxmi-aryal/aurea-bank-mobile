import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import { BankingScreen, SectionHeading, bankStyles } from "../components/BankingScreen";
import Card from "../components/Card";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, Radius, Spacing } from "../theme";
import { timeAgo } from "../utils/format";

const NOTIFICATION_TYPES = {
  success: {
    icon: "checkmark-circle-outline",
    color: Colors.success,
    bg: Colors.successBg,
  },
  security: {
    icon: "shield-checkmark-outline",
    color: Colors.info,
    bg: Colors.infoBg,
  },
  warning: {
    icon: "alert-circle-outline",
    color: Colors.warning,
    bg: Colors.warningBg,
  },
};

export default function Notifications({ navigation }) {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    removeNotification,
    clearNotifications,
  } = useBank();
  const [filter, setFilter] = React.useState("all");
  const [clearing, setClearing] = React.useState(false);

  const filtered =
    filter === "unread"
      ? notifications.filter((n) => !n.read)
      : notifications;

  return (
    <BankingScreen
      title="Notifications"
      right={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notification settings"
          onPress={() => navigation.navigate("AccountSettings")}
          hitSlop={8}
        >
          <Ionicons name="settings-outline" size={23} color={Colors.text} />
        </Pressable>
      }
    >
      <View style={styles.heading}>
        <View style={styles.headingCopy}>
          <Text style={bankStyles.title}>Inbox</Text>
          <Text style={bankStyles.body}>
            {unreadCount
              ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
              : "You're all caught up"}
          </Text>
        </View>
        {unreadCount ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mark all as read"
            onPress={markAllNotificationsRead}
            style={styles.markAll}
          >
            <Ionicons
              name="checkmark-done-outline"
              size={18}
              color={Colors.primary}
            />
            <Text style={bankStyles.link}>Mark all read</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.filters}>
        {[
          ["all", `All (${notifications.length})`],
          ["unread", `Unread (${unreadCount})`],
        ].map(([id, label]) => (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityState={{ selected: filter === id }}
            onPress={() => setFilter(id)}
            style={[styles.filter, filter === id && styles.filterOn]}
          >
            <Text
              style={[styles.filterText, filter === id && styles.filterTextOn]}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {filtered.length ? (
        <Card padded={false} style={styles.listCard}>
          {filtered.map((item, index) => {
            const type =
              NOTIFICATION_TYPES[item.type] || NOTIFICATION_TYPES.security;
            return (
              <View
                key={item.id}
                style={[
                  styles.message,
                  index > 0 && styles.divider,
                  !item.read && styles.unread,
                ]}
              >
                <View style={[styles.icon, { backgroundColor: type.bg }]}>
                  <Ionicons name={type.icon} size={22} color={type.color} />
                </View>
                <View style={styles.body}>
                  <View style={styles.titleRow}>
                    <Text style={styles.title}>{item.title}</Text>
                    {!item.read ? <View style={styles.dot} /> : null}
                  </View>
                  <Text style={styles.text}>{item.message}</Text>
                  <Text style={styles.time}>{timeAgo(item.date)}</Text>
                  {!item.read ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Mark as read"
                      onPress={() => markNotificationRead(item.id)}
                      style={styles.read}
                    >
                      <Text style={bankStyles.link}>Mark as read</Text>
                    </Pressable>
                  ) : null}
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Delete notification"
                  onPress={() => removeNotification(item.id)}
                  hitSlop={8}
                  style={styles.delete}
                >
                  <Ionicons
                    name="trash-outline"
                    color={Colors.textSubtle}
                    size={18}
                  />
                </Pressable>
              </View>
            );
          })}
        </Card>
      ) : (
        <Card style={styles.empty}>
          <Ionicons
            name="notifications-off-outline"
            size={34}
            color={Colors.primary}
          />
          <Text style={bankStyles.title}>
            {filter === "unread" ? "All caught up!" : "No notifications"}
          </Text>
          <Text style={bankStyles.body}>
            Account alerts and payment updates will appear here.
          </Text>
        </Card>
      )}

      {notifications.length ? (
        clearing ? (
          <Card style={bankStyles.group}>
            <SectionHeading
              title="Clear all notifications?"
              subtitle="This removes the current messages from your inbox."
            />
            <AppButton
              title="Clear all"
              variant="danger"
              onPress={() => {
                clearNotifications();
                setClearing(false);
              }}
            />
            <AppButton
              title="Cancel"
              variant="ghost"
              onPress={() => setClearing(false)}
            />
          </Card>
        ) : (
          <AppButton
            title="Clear All Notifications"
            variant="ghost"
            onPress={() => setClearing(true)}
          />
        )
      ) : null}

      <AppButton
        title="Notification settings"
        variant="outline"
        icon="settings-outline"
        onPress={() => navigation.navigate("AccountSettings")}
      />
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headingCopy: {
    flex: 1,
    gap: 3,
  },
  markAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 10,
  },
  filters: {
    flexDirection: "row",
    gap: 4,
    padding: 4,
    backgroundColor: Colors.primaryTint,
    borderRadius: Radius.md,
  },
  filter: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: Radius.sm,
  },
  filterOn: {
    backgroundColor: Colors.surface,
  },
  filterText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.textMuted,
  },
  filterTextOn: {
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  listCard: {
    overflow: "hidden",
  },
  message: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    alignItems: "flex-start",
  },
  unread: {
    backgroundColor: Colors.primaryLight,
  },
  divider: {
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  title: {
    fontFamily: Fonts.bold,
    color: Colors.text,
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  text: {
    fontFamily: Fonts.regular,
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  time: {
    fontFamily: Fonts.regular,
    color: Colors.textSubtle,
    fontSize: 11,
  },
  read: {
    paddingTop: 5,
    paddingBottom: 4,
    alignSelf: "flex-start",
  },
  delete: {
    width: 26,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: {
    alignItems: "center",
    padding: Spacing.xxl,
    gap: 12,
  },
});
