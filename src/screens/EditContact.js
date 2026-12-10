import * as React from "react";
import { Text } from "react-native";
import AppButton from "../components/AppButton";
import { BankingScreen, SectionHeading, bankStyles } from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import {
  createVerificationCode,
  verificationError,
} from "../utils/localCredentials";
import {
  runValidators,
  validateContactEmail,
  validatePhone,
  validatePostalCode,
} from "../utils/validation";

const contactValues = (user) => ({
  contactEmail: user.contactEmail || user.email,
  phone: user.phone || "",
  address: user.address || "",
  postalCode: user.postalCode || "",
  city: user.city || "",
});

export default function EditContact({ navigation }) {
  const { user, updateContactDetails } = useBank();
  const original = contactValues(user);
  const [form, setForm] = React.useState(original);
  const [password, setPassword] = React.useState("");
  const [code, setCode] = React.useState("");
  const [verification, setVerification] = React.useState(null);
  const [errors, setErrors] = React.useState({});
  const [submitting, setSubmitting] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  const normalized = {
    contactEmail: form.contactEmail.trim(),
    phone: form.phone.trim(),
    address: form.address.trim(),
    postalCode: form.postalCode.trim(),
    city: form.city.trim(),
  };

  const needsCode =
    normalized.contactEmail !== original.contactEmail ||
    normalized.phone !== original.phone;
  const changed = Object.keys(normalized).some(
    (key) => normalized[key] !== original[key]
  );

  const setField = (key) => (value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: null, general: null }));
    if (["contactEmail", "phone"].includes(key)) {
      setVerification(null);
      setCode("");
    }
  };

  const validate = () =>
    runValidators({
      contactEmail: () => validateContactEmail(normalized.contactEmail),
      phone: () => validatePhone(normalized.phone),
      postalCode: () => validatePostalCode(normalized.postalCode),
    });

  const handleRequestCode = () => {
    const problems = validate();
    setErrors(problems);
    if (Object.keys(problems).length) return;
    setVerification({
      ...createVerificationCode(),
      contactEmail: normalized.contactEmail,
      phone: normalized.phone,
    });
    setCode("");
  };

  const handleSave = async () => {
    if (submitting) return;
    const problems = validate();
    if (needsCode) {
      const problem = verificationError(verification, code);
      if (problem) problems.code = problem;
    }
    if (!password) problems.password = "Enter your password to confirm.";
    setErrors(problems);
    if (Object.keys(problems).length) return;

    setSubmitting(true);
    try {
      const problem = await updateContactDetails(
        normalized,
        password,
        verification,
        code
      );
      if (problem) {
        setErrors({ general: problem });
      } else {
        setPassword("");
        setCode("");
        setSaved(true);
      }
    } catch {
      setErrors({ general: "Could not save contact details. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BankingScreen
      title="Edit contact details"
      footer={
        <AppButton
          title={saved ? "Done" : "Save changes"}
          icon="checkmark-outline"
          loading={submitting}
          disabled={!saved && !changed}
          onPress={saved ? () => navigation.goBack() : handleSave}
        />
      }
    >
      {saved ? (
        <InfoBox
          tone="success"
          title="Contact details updated"
          text="Your new contact information has been saved."
        />
      ) : (
        <>
          <Card style={bankStyles.group}>
            <SectionHeading title="Contact information" />
            <TextField
              label="Contact email"
              icon="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              value={form.contactEmail}
              onChangeText={setField("contactEmail")}
              maxLength={120}
              error={errors.contactEmail}
            />
            <TextField
              label="Mobile number (+00)"
              icon="call-outline"
              keyboardType="phone-pad"
              value={form.phone}
              onChangeText={(value) =>
                setField("phone")(value.replace(/[^\d ]/g, ""))
              }
              maxLength={11}
              error={errors.phone}
            />
            {needsCode ? (
              <>
                <AppButton
                  title={
                    verification ? "Get new code" : "Get verification code"
                  }
                  variant="outline"
                  icon="keypad-outline"
                  onPress={handleRequestCode}
                />
                {verification ? (
                  <InfoBox
                    title="One-time code"
                    text={`${verification.code} · Valid for five minutes`}
                  />
                ) : null}
                <TextField
                  label="Verification code"
                  placeholder="6-digit code"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={code}
                  onChangeText={(value) => setCode(value.replace(/\D/g, ""))}
                  error={errors.code}
                />
              </>
            ) : null}
          </Card>

          <Card style={bankStyles.group}>
            <SectionHeading
              title="Correspondence address"
              subtitle="Optional contact address"
            />
            <TextField
              label="Street and house number"
              placeholder="Street, building and apartment"
              value={form.address}
              onChangeText={setField("address")}
              maxLength={150}
            />
            <TextField
              label="Postal code"
              placeholder="1000-000"
              value={form.postalCode}
              onChangeText={setField("postalCode")}
              keyboardType="numbers-and-punctuation"
              maxLength={8}
              error={errors.postalCode}
            />
            <TextField
              label="City"
              placeholder="Aurea City"
              value={form.city}
              onChangeText={setField("city")}
              maxLength={80}
            />
          </Card>

          <Card style={bankStyles.group}>
            <SectionHeading
              title="Confirm your identity"
              subtitle="Enter your current account password before saving."
            />
            <TextField
              label="Account password"
              placeholder="Enter current password"
              secure
              value={password}
              onChangeText={setPassword}
              error={errors.password}
            />
          </Card>

          {errors.general ? (
            <Text style={bankStyles.error} accessibilityLiveRegion="polite">
              {errors.general}
            </Text>
          ) : null}
        </>
      )}
    </BankingScreen>
  );
}
