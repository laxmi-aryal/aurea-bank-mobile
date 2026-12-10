import * as React from "react";
import AppButton from "../components/AppButton";
import {
  BankingScreen,
  DetailRows,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import { useBank } from "../context/BankContext";

const maskNif = (value) => (value ? `•••••${value.slice(-4)}` : "—");

export default function PersonalInformation({ navigation }) {
  const { user } = useBank();

  return (
    <BankingScreen title="Personal information">
      <SectionHeading
        title="Identity & academic details"
        subtitle="Account holder information"
      />
      <Card>
        <DetailRows
          rows={[
            ["Full name", user.fullName],
            ["Tax ID", maskNif(user.nif)],
            ["AU ID", user.memberId],
            ["Username", user.username],
            ["Institutional email", user.email],
            ["Role at AU", user.role],
            ["School", user.school],
          ]}
        />
      </Card>
      <InfoBox
        icon="lock-closed-outline"
        text="To change legal identity or academic details, contact academic support."
      />

      <SectionHeading
        title="Contact details"
        subtitle="Keep your contact information up to date."
      />
      <Card style={bankStyles.group}>
        <DetailRows
          rows={[
            [
              "Mobile number",
              user.phone ? `+00 ${user.phone}` : "Not provided",
            ],
            ["Contact email", user.contactEmail || user.email],
            ["Address", user.address || "Not provided"],
            ["Postal code", user.postalCode || "Not provided"],
            ["City", user.city || "Not provided"],
          ]}
        />
        <AppButton
          title="Edit contact details"
          icon="create-outline"
          onPress={() => navigation.navigate("EditContact")}
        />
      </Card>
      <AppButton
        title="Contact support"
        variant="outline"
        icon="chatbubble-ellipses-outline"
        onPress={() => navigation.navigate("Help")}
      />
    </BankingScreen>
  );
}
