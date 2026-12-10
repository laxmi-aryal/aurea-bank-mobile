import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import { DetailRows } from "../components/BankingScreen";
import Card from "../components/Card";
import Checkbox from "../components/Checkbox";
import InfoBox from "../components/InfoBox";
import Logo from "../components/Logo";
import Screen from "../components/Screen";
import ScreenHeader from "../components/ScreenHeader";
import StepIndicator from "../components/StepIndicator";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, FontSize, Radius, Spacing } from "../theme";
import {
  createVerificationCode,
  verificationError,
} from "../utils/localCredentials";
import {
  ACADEMIC_ROLES,
  SCHOOLS,
  lookupAcademicRecord,
} from "../utils/onboarding";
import {
  academicDomain,
  required,
  runValidators,
  validateAcademicEmail,
  validateNif,
  validatePhone,
} from "../utils/validation";

const OTHER_SCHOOL = "Other university unit";

export default function JoinUs({ navigation }) {
  const { signupDraft, updateSignupDraft, accountExists } = useBank();
  const [role, setRole] = React.useState(signupDraft.role || "");
  const [email, setEmail] = React.useState(signupDraft.email || "");
  const [consent, setConsent] = React.useState(
    signupDraft.academicConsent ?? false
  );
  const [stage, setStage] = React.useState("academic");
  const [record, setRecord] = React.useState(null);
  const [form, setForm] = React.useState({
    fullName: "",
    nif: "",
    phone: "",
    school: "",
    otherSchool: "",
    otp: "",
  });
  const [verification, setVerification] = React.useState(null);
  const [errors, setErrors] = React.useState({});

  const domain = academicDomain(role);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: null }));
    if (key === "phone") {
      setVerification(null);
      setForm((prev) => ({ ...prev, otp: "" }));
    }
    if (key === "school" && value !== OTHER_SCHOOL) {
      setForm((prev) => ({ ...prev, otherSchool: "" }));
      setErrors((prev) => ({ ...prev, otherSchool: null }));
    }
  };

  const handleLookup = () => {
    const nextErrors = runValidators({
      role: () => required(role, "Academic role"),
      email: () => validateAcademicEmail(email, role),
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const normalized = email.trim().toLowerCase();
    const localRecord = lookupAcademicRecord(normalized, role, consent);
    const same = signupDraft.email === normalized && signupDraft.role === role;
    const savedSchool = same ? signupDraft.school || "" : "";
    const isCustomSchool =
      !!savedSchool &&
      !SCHOOLS.includes(savedSchool) &&
      savedSchool !== OTHER_SCHOOL;

    setRecord(localRecord);
    setForm({
      fullName:
        localRecord?.fullName || (same ? signupDraft.fullName : "") || "",
      nif: localRecord?.nif || (same ? signupDraft.nif : "") || "",
      school:
        localRecord?.school ||
        (isCustomSchool ? OTHER_SCHOOL : savedSchool) ||
        "",
      otherSchool: localRecord ? "" : isCustomSchool ? savedSchool : "",
      phone: localRecord?.phone || (same ? signupDraft.phone : "") || "",
      otp: "",
    });
    setVerification(null);
    setStage("details");
  };

  const handleRequestCode = () => {
    const problem = validatePhone(form.phone);
    if (problem) return setErrors((prev) => ({ ...prev, phone: problem }));
    setVerification(createVerificationCode());
    setField("otp", "");
  };

  const handleNext = () => {
    const isOther = form.school === OTHER_SCHOOL;
    const nextErrors = runValidators({
      fullName: () => required(form.fullName, "Legal name"),
      nif: () => validateNif(form.nif),
      phone: () => validatePhone(form.phone),
      school: () => required(form.school, "School or unit"),
      ...(isOther
        ? {
            otherSchool: () =>
              required(form.otherSchool, "School or unit name"),
          }
        : {}),
      otp: () => verificationError(verification, form.otp),
    });

    const normalized = email.trim().toLowerCase();
    const username = normalized.split("@")[0];
    if (
      !Object.keys(nextErrors).length &&
      accountExists(username, normalized, form.nif)
    ) {
      nextErrors.email = "An account already exists for these details.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const { otp: _otp, otherSchool, ...details } = form;
    const resolvedSchool = isOther ? otherSchool.trim() : details.school;

    updateSignupDraft({
      ...details,
      school: resolvedSchool,
      email: normalized,
      username,
      role,
      academicConsent: consent,
      recordReused: !!record,
      documents: {},
      identityCapture: null,
      declaration: null,
    });
    navigation.navigate("SignupDocuments");
  };

  const renderChoice = (item, chosen, onPress) => (
    <Pressable
      key={item}
      accessibilityRole="radio"
      accessibilityState={{ checked: item === chosen }}
      onPress={onPress}
      style={[styles.chip, item === chosen && styles.chosen]}
    >
      <Text style={[styles.chipText, item === chosen && styles.chosenText]}>
        {item}
      </Text>
    </Pressable>
  );

  return (
    <Screen
      header={
        <>
          <ScreenHeader
            title="Create account"
            onBack={() => {
              if (stage === "details") {
                setStage("academic");
                setErrors({});
              } else if (navigation.canGoBack()) {
                navigation.goBack();
              }
            }}
          />
          <StepIndicator step={1} />
        </>
      }
      footer={
        <View style={styles.footer}>
          <AppButton
            title={stage === "academic" ? "Continue" : "Save & continue"}
            iconRight="arrow-forward"
            onPress={stage === "academic" ? handleLookup : handleNext}
          />
          {stage === "details" ? (
            <AppButton
              title="Change academic details"
              variant="ghost"
              onPress={() => {
                setStage("academic");
                setErrors({});
              }}
            />
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate("Login")}
            >
              <Text style={styles.login}>Already registered? Sign in</Text>
            </Pressable>
          )}
        </View>
      }
    >
      <Text style={styles.title}>
        {stage === "academic"
          ? "Connect your academic account"
          : "Review your details"}
      </Text>
      <Text style={styles.subtitle}>
        {stage === "academic"
          ? "Start with your Aurea University affiliation. We only ask for information that is not already available."
          : "Confirm your contact information before attaching the required documents."}
      </Text>

      {stage === "academic" ? (
        <>
          <Card style={styles.card}>
            <Text style={styles.section}>Academic affiliation</Text>
            <Text style={styles.label}>Your role at Aurea University</Text>
            <View style={styles.chips}>
              {ACADEMIC_ROLES.map((item) =>
                renderChoice(item, role, () => {
                  setRole(item);
                  setErrors({});
                })
              )}
            </View>
            {errors.role ? <Text style={styles.error}>{errors.role}</Text> : null}
            <TextField
              label="Institutional email"
              required
              icon="mail-outline"
              placeholder={
                role === "Student"
                  ? "a12345@students.aurea.edu"
                  : "name@aurea.edu"
              }
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setErrors((prev) => ({ ...prev, email: null }));
              }}
              error={errors.email}
              hint={
                role ? `Required domain: @${domain}` : "Choose your role first."
              }
            />
          </Card>

          <Card style={styles.card}>
            <View style={styles.consentHeader}>
              <Logo size={64} />
              <View style={styles.consentCopy}>
                <Text style={styles.section}>Reuse academic details</Text>
                <Text style={styles.body}>
                  Authorise the use of your existing name, member number, school
                  and registered contact details for your account application.
                </Text>
              </View>
            </View>
            <Checkbox checked={consent} onChange={setConsent}>
              <Text style={styles.body}>
                I authorise reuse of available academic information for this
                application.
              </Text>
            </Checkbox>
            <Text style={styles.muted}>
              If a record is unavailable, you can provide the missing details
              manually.
            </Text>
          </Card>
        </>
      ) : (
        <>
          {record ? (
            <Card style={styles.card}>
              <View style={styles.recordHeading}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={24}
                  color={Colors.success}
                />
                <Text style={styles.section}>Academic record available</Text>
              </View>
              <DetailRows
                rows={[
                  ["Name", form.fullName],
                  ["Member ID", email.split("@")[0]],
                  ["Role", role],
                  ["School / unit", form.school],
                  ["Tax ID", `${form.nif.slice(0, 3)} ••• •••`],
                ]}
              />
              <Text style={styles.muted}>
                Details were matched in the local academic directory. They do
                not need to be entered again.
              </Text>
            </Card>
          ) : (
            <Card style={styles.card}>
              <InfoBox
                title="Additional details needed"
                text="No academic record is available locally. Enter the missing information once."
              />
              <TextField
                label="Legal name"
                required
                icon="person-outline"
                placeholder="Full name on your identity document"
                autoCapitalize="words"
                value={form.fullName}
                onChangeText={(value) => setField("fullName", value)}
                error={errors.fullName}
              />
              <TextField
                label="Tax ID"
                required
                icon="id-card-outline"
                placeholder="9 digits"
                keyboardType="number-pad"
                maxLength={9}
                value={form.nif}
                onChangeText={(value) =>
                  setField("nif", value.replace(/\D/g, ""))
                }
                error={errors.nif}
              />
              <Text style={styles.label}>School or unit</Text>
              <View style={styles.chips}>
                {SCHOOLS.map((item) =>
                  renderChoice(item, form.school, () =>
                    setField("school", item)
                  )
                )}
              </View>
              {errors.school ? (
                <Text style={styles.error}>{errors.school}</Text>
              ) : null}
              {form.school === OTHER_SCHOOL ? (
                <TextField
                  label="Specify school or unit"
                  required
                  icon="business-outline"
                  placeholder="e.g. Research Lab, Graduate Office, Central Services"
                  value={form.otherSchool}
                  onChangeText={(value) => setField("otherSchool", value)}
                  maxLength={80}
                  error={errors.otherSchool}
                />
              ) : null}
            </Card>
          )}

          <Card style={styles.card}>
            <Text style={styles.section}>Confirm mobile number</Text>
            {record ? (
              <DetailRows
                rows={[["Registered mobile", `+00 ${form.phone}`]]}
              />
            ) : (
              <TextField
                label="Mobile number"
                required
                icon="call-outline"
                placeholder="e.g. 912 345 678"
                keyboardType="phone-pad"
                maxLength={11}
                value={form.phone}
                onChangeText={(value) =>
                  setField("phone", value.replace(/[^\d ]/g, ""))
                }
                error={errors.phone}
              />
            )}
            <AppButton
              title={
                verification ? "Get a new code" : "Get verification code"
              }
              variant="outline"
              onPress={handleRequestCode}
            />
            {verification ? (
              <>
                <InfoBox
                  title="Local verification code"
                  text={`${verification.code} · expires in five minutes`}
                />
                <TextField
                  label="Verification code"
                  placeholder="6 digits"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={form.otp}
                  onChangeText={(value) =>
                    setField("otp", value.replace(/\D/g, ""))
                  }
                  error={errors.otp}
                />
              </>
            ) : errors.otp ? (
              <Text style={styles.error}>{errors.otp}</Text>
            ) : null}
            {errors.email ? (
              <Text style={styles.error}>{errors.email}</Text>
            ) : null}
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.xxl,
    letterSpacing: -0.7,
    color: Colors.text,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.sm,
    lineHeight: 21,
    color: Colors.textMuted,
    marginTop: 8,
    marginBottom: 20,
  },
  card: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  section: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.lg,
    color: Colors.text,
    flexShrink: 1,
  },
  label: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  body: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    lineHeight: 20,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
  },
  chosen: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryTint,
  },
  chipText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.textMuted,
  },
  chosenText: {
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  consentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  consentCopy: {
    flex: 1,
    gap: 5,
  },
  recordHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  muted: {
    fontFamily: Fonts.regular,
    color: Colors.textSubtle,
    fontSize: 12,
    lineHeight: 18,
  },
  error: {
    fontFamily: Fonts.regular,
    color: Colors.danger,
    fontSize: 12,
    lineHeight: 18,
  },
  footer: {
    gap: 4,
  },
  login: {
    fontFamily: Fonts.bold,
    color: Colors.primary,
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 10,
  },
});
