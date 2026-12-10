import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import { DetailRows } from "../components/BankingScreen";
import Card from "../components/Card";
import Checkbox from "../components/Checkbox";
import InfoBox from "../components/InfoBox";
import Screen from "../components/Screen";
import ScreenHeader from "../components/ScreenHeader";
import StepIndicator from "../components/StepIndicator";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, FontSize, Spacing } from "../theme";
import { completeIdentityCapture } from "../utils/identity";
import { formatDate } from "../utils/format";
import {
  declarationReady,
  documentsReady,
  requiredDocuments,
} from "../utils/onboarding";

export default function Terms() {
  const { completeSignup, signupDraft } = useBank();
  const [declaration, setDeclaration] = React.useState({
    responsibleUse: false,
    privacy: false,
    accuracy: false,
    signedName: "",
  });
  const [error, setError] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const identityReady = completeIdentityCapture(signupDraft.identityCapture);
  const docsReady = documentsReady(signupDraft);
  const ready =
    identityReady && docsReady && declarationReady(signupDraft, declaration);

  const setField = (key, value) => {
    setDeclaration((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (!ready) {
      return setError(
        "Complete the declarations and sign using your legal name."
      );
    }
    setSubmitting(true);
    try {
      const failure = await completeSignup(declaration);
      if (failure) setError(failure);
    } catch {
      setError("Could not submit your application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen
      header={
        <>
          <ScreenHeader title="Create account" />
          <StepIndicator step={5} />
        </>
      }
      footer={
        <AppButton
          title="Sign & create account"
          icon="checkmark-circle-outline"
          disabled={!ready}
          loading={submitting}
          onPress={handleSubmit}
        />
      }
    >
      <Text style={styles.title}>Review and sign</Text>
      <Text style={styles.subtitle}>
        Confirm the information in your application, then sign the
        account-opening declaration.
      </Text>

      <Card style={styles.card}>
        <Text style={styles.section}>Application summary</Text>
        <DetailRows
          rows={[
            ["Applicant", signupDraft.fullName],
            ["Institutional email", signupDraft.email],
            ["Academic role", signupDraft.role],
            ["School / unit", signupDraft.school],
            [
              "Academic information",
              signupDraft.recordReused
                ? "Reused local record"
                : "Provided by applicant",
            ],
          ]}
        />
        {requiredDocuments(signupDraft.role, signupDraft.recordReused).map(
          (doc) => {
            const attached = !!signupDraft.documents?.[doc.id];
            return (
              <View key={doc.id} style={styles.status}>
                <Ionicons
                  name={
                    attached
                      ? "checkmark-circle-outline"
                      : "alert-circle-outline"
                  }
                  size={19}
                  color={attached ? Colors.success : Colors.danger}
                />
                <Text style={styles.body}>
                  {doc.title} · {attached ? "Attached" : "Required"}
                </Text>
              </View>
            );
          }
        )}
        <View style={styles.status}>
          <Ionicons
            name={
              identityReady
                ? "checkmark-circle-outline"
                : "alert-circle-outline"
            }
            size={19}
            color={identityReady ? Colors.success : Colors.danger}
          />
          <Text style={styles.body}>
            Live selfie · {identityReady ? "Captured" : "Required"}
          </Text>
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.section}>Account-opening declaration</Text>
        <Checkbox
          checked={declaration.accuracy}
          onChange={(value) => setField("accuracy", value)}
        >
          <Text style={styles.body}>
            I declare that the information and documents provided are accurate
            and belong to me. I will report any material changes to my academic
            or contact details.
          </Text>
        </Checkbox>
        <Checkbox
          checked={declaration.responsibleUse}
          onChange={(value) => setField("responsibleUse", value)}
        >
          <Text style={styles.body}>
            I will use this account for lawful purposes and keep my credentials
            and banking PIN private.
          </Text>
        </Checkbox>
        <Checkbox
          checked={declaration.privacy}
          onChange={(value) => setField("privacy", value)}
        >
          <Text style={styles.body}>
            I acknowledge that the application and attachments are processed
            locally for this prototype. No real account is opened or financial
            service provided.
          </Text>
        </Checkbox>
        <TextField
          label="Electronic acknowledgement"
          required
          placeholder="Type your full legal name"
          value={declaration.signedName}
          autoCapitalize="words"
          onChangeText={(value) => setField("signedName", value)}
          hint="Enter the name shown in your application summary."
        />
        <Text style={styles.muted}>Signing date: {formatDate(Date.now())}</Text>
      </Card>

      {!identityReady || !docsReady ? (
        <InfoBox
          tone="warning"
          text="Return to the supporting documents and live selfie steps before signing."
        />
      ) : null}

      {error ? <InfoBox tone="warning" text={error} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    letterSpacing: -0.7,
    color: Colors.text,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 21,
    color: Colors.textMuted,
    marginTop: 8,
    marginBottom: 20,
  },
  card: {
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  section: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.lg,
    color: Colors.text,
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  body: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.sm,
    lineHeight: 20,
    color: Colors.textMuted,
    flexShrink: 1,
  },
  muted: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.textSubtle,
  },
});
