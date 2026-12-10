import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import {
  BankingScreen,
  ChoiceList,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import ProfileAvatar from "../components/ProfileAvatar";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, Radius, Spacing } from "../theme";

export default function Profile({ navigation }) {
  const { user, signOut } = useBank();
  const [confirmLogout, setConfirmLogout] = React.useState(false);
  const isPending = user.verificationStatus === "Pending verification";
  const statusLabel = isPending ? "Pending verification" : "Account active";

  return (
    <BankingScreen title="Profile" tab="Profile" navigation={navigation}>
      <Card style={styles.identity}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Edit profile photo"
          onPress={() => navigation.navigate("ProfilePhoto")}
          style={styles.avatar}
        >
          <ProfileAvatar user={user} size={74} />
          <View style={styles.camera}>
            <Ionicons
              name="camera-outline"
              size={16}
              color={Colors.primaryDark}
            />
          </View>
        </Pressable>

        <View style={styles.identityText}>
          <Text style={styles.name}>{user.fullName}</Text>
          <Text style={styles.meta}>
            {user.role} · {user.school}
          </Text>
          <Text style={styles.meta} numberOfLines={2}>
            {user.email}
          </Text>
          <View style={[styles.status, isPending && styles.statusPending]}>
            <View
              style={[styles.statusDot, isPending && styles.statusDotPending]}
            />
            <Text
              style={[styles.statusText, isPending && styles.statusTextPending]}
            >
              {statusLabel}
            </Text>
          </View>
        </View>
      </Card>

      <SectionHeading title="Personal details" />
      <ChoiceList
        options={[
          {
            id: "PersonalInformation",
            title: "Personal information",
            subtitle: "Identity and contact details",
            icon: "person-outline",
          },
          {
            id: "ProfilePhoto",
            title: "Profile photo",
            subtitle: "Manage your account photo",
            icon: "image-outline",
          },
          {
            id: "AccountSettings",
            title: "Account settings",
            subtitle: "Account identifiers and alerts",
            icon: "settings-outline",
          },
        ]}
        onSelect={(id) => navigation.navigate(id)}
      />

      <SectionHeading title="Security & services" />
      <ChoiceList
        options={[
          {
            id: "SecuritySettings",
            title: "Security settings",
            subtitle: "Password, PIN and biometrics",
            icon: "shield-checkmark-outline",
          },
          {
            id: "Cards",
            title: "My cards",
            subtitle: "Card controls and limits",
            icon: "card-outline",
          },
          {
            id: "QuickPay",
            title: "QuickPay",
            subtitle: "Instant mobile payments",
            icon: "phone-portrait-outline",
          },
          {
            id: "Notifications",
            title: "Notifications",
            subtitle: "Account activity and security alerts",
            icon: "notifications-outline",
          },
        ]}
        onSelect={(id) => navigation.navigate(id)}
      />

      <SectionHeading title="Support" />
      <ChoiceList
        options={[
          {
            id: "Help",
            title: "Help & support",
            subtitle: "FAQs and support requests",
            icon: "help-circle-outline",
          },
        ]}
        onSelect={(id) => navigation.navigate(id)}
      />

      {confirmLogout ? (
        <Card style={bankStyles.group}>
          <SectionHeading
            title="Sign out of your account?"
            subtitle="You can sign in again using your account credentials."
          />
          <AppButton
            title="Sign out"
            variant="danger"
            icon="log-out-outline"
            onPress={signOut}
          />
          <AppButton
            title="Cancel"
            variant="ghost"
            onPress={() => setConfirmLogout(false)}
          />
        </Card>
      ) : (
        <AppButton
          title="Sign out"
          variant="danger"
          icon="log-out-outline"
          onPress={() => setConfirmLogout(true)}
        />
      )}

      <Text style={styles.version}>Aurea Bank · Aurea University</Text>
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
    padding: Spacing.lg,
  },
  avatar: {
    marginRight: 3,
  },
  camera: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.accent,
    borderColor: Colors.surface,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  identityText: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  name: {
    fontFamily: Fonts.bold,
    color: Colors.text,
    fontSize: 19,
    letterSpacing: -0.55,
  },
  meta: {
    fontFamily: Fonts.regular,
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  status: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.successBg,
    paddingVertical: 4,
    paddingHorizontal: 7,
    borderRadius: Radius.pill,
    marginTop: 4,
  },
  statusPending: {
    backgroundColor: Colors.warningBg,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  statusDotPending: {
    backgroundColor: Colors.warning,
  },
  statusText: {
    color: Colors.success,
    fontFamily: Fonts.bold,
    fontSize: 10,
  },
  statusTextPending: {
    color: Colors.warning,
  },
  version: {
    fontFamily: Fonts.regular,
    textAlign: "center",
    color: Colors.textSubtle,
    fontSize: 11,
    marginBottom: 16,
  },
});
