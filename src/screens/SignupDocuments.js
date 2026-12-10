import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import Screen from "../components/Screen";
import ScreenHeader from "../components/ScreenHeader";
import StepIndicator from "../components/StepIndicator";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, Radius } from "../theme";
import {
  documentsReady,
  requiredDocuments,
  validDocument,
} from "../utils/onboarding";
import { pickLoanDocument } from "../utils/pickLoanDocument";

export default function SignupDocuments({ navigation }) {
  const { signupDraft, updateSignupDraft } = useBank();
  const [documents, setDocuments] = React.useState(signupDraft.documents || {});
  const [busy, setBusy] = React.useState(null);
  const [error, setError] = React.useState("");

  const items = requiredDocuments(signupDraft.role, signupDraft.recordReused);

  const handleChoose = async (id) => {
    if (busy) return;
    setBusy(id);
    setError("");
    try {
      const result = await pickLoanDocument();
      if (result && validDocument(result)) {
        setDocuments((prev) => ({ ...prev, [id]: result }));
      } else if (result) {
        setError("Choose a PDF, JPG or PNG document up to 10 MB.");
      }
    } catch (err) {
      setError(err.message || "Could not open the document.");
    } finally {
      setBusy(null);
    }
  };

  const handleProceed = () => {
    if (!documentsReady({ ...signupDraft, documents })) {
      return setError("Attach all required documents before continuing.");
    }
    updateSignupDraft({ documents, identityCapture: null, declaration: null });
    navigation.navigate("SignUpSecurity");
  };

  return (
    <Screen
      header={
        <>
          <ScreenHeader title="Create account" />
          <StepIndicator step={2} />
        </>
      }
      footer={
        <AppButton
          title="Continue"
          iconRight="arrow-forward"
          disabled={!!busy || !documentsReady({ ...signupDraft, documents })}
          onPress={handleProceed}
        />
      }
    >
      <Text style={styles.title}>Supporting documents</Text>
      <Text style={styles.subtitle}>
        Provide the documents needed to complete your account application.
      </Text>

      {signupDraft.recordReused ? (
        <InfoBox
          tone="success"
          title="Affiliation details already available"
          text="No additional enrolment or appointment certificate is needed for this local record."
        />
      ) : null}

      {items.map((item) => (
        <Card key={item.id} style={styles.card}>
          <View style={styles.heading}>
            <View style={styles.icon}>
              <Ionicons
                name={
                  documents[item.id]
                    ? "checkmark-circle-outline"
                    : "document-text-outline"
                }
                size={23}
                color={documents[item.id] ? Colors.success : Colors.primary}
              />
            </View>
            <View style={styles.headingCopy}>
              <Text style={styles.section}>{item.title}</Text>
              <Text style={styles.subtitleSmall}>{item.detail}</Text>
            </View>
          </View>

          {documents[item.id] ? (
            <View style={styles.file}>
              <Ionicons
                name="document-attach-outline"
                color={Colors.primary}
                size={20}
              />
              <View style={styles.fileMeta}>
                <Text numberOfLines={2} style={styles.fileName}>
                  {documents[item.id].name}
                </Text>
                <Text style={styles.subtitleSmall}>
                  {Math.max(1, Math.round(documents[item.id].size / 1024))} KB ·
                  attached
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item.title}`}
                hitSlop={8}
                onPress={() =>
                  setDocuments((prev) => ({ ...prev, [item.id]: null }))
                }
              >
                <Ionicons
                  name="close-circle-outline"
                  color={Colors.textMuted}
                  size={23}
                />
              </Pressable>
            </View>
          ) : null}

          <AppButton
            title={documents[item.id] ? "Replace document" : "Attach document"}
            accessibilityLabel={`${documents[item.id] ? "Replace" : "Attach"} ${item.title}`}
            icon="attach-outline"
            variant="outline"
            loading={busy === item.id}
            disabled={!!busy}
            onPress={() => handleChoose(item.id)}
          />
        </Card>
      ))}

      {error ? <InfoBox tone="warning" text={error} /> : null}

      <InfoBox
        icon="lock-closed-outline"
        title="Document privacy"
        text="PDF, JPG or PNG · up to 10 MB each. Files stay on this device during the application."
      />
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
    lineHeight: 20,
    color: Colors.textMuted,
    marginTop: 8,
    marginBottom: 20,
  },
  card: {
    gap: 12,
    marginVertical: 8,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headingCopy: {
    flex: 1,
    gap: 3,
  },
  icon: {
    width: 45,
    height: 45,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryTint,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    fontFamily: Fonts.bold,
    color: Colors.text,
    fontSize: 15,
  },
  subtitleSmall: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  file: {
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  fileMeta: {
    flex: 1,
    minWidth: 0,
  },
  fileName: {
    fontFamily: Fonts.bold,
    color: Colors.text,
    fontSize: 13,
  },
});
