import * as React from "react";
import AppButton from "../components/AppButton";
import {
  BankingScreen,
  ChoiceList,
  DetailRows,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import PaymentCard from "../components/PaymentCard";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import { useCardReview } from "../hooks/useCardReview";
import { CARD_OPTIONS } from "../utils/cards";
import { formatCurrency } from "../utils/format";

const REPLACEMENT_REASONS = [
  { id: "damaged", title: "Damaged card", icon: "card-outline" },
  { id: "lost", title: "Lost card", icon: "search-outline" },
  { id: "stolen", title: "Stolen card", icon: "shield-outline" },
];

export default function CardApplication({ navigation, route }) {
  const { user, bank } = useBank();
  const type = route.params?.type === "virtual" ? "virtual" : "physical";
  const replacing = route.params?.replaceId;
  const option = CARD_OPTIONS.find((item) => item.id === type);

  const [address, setAddress] = React.useState(
    [user.address, user.postalCode, user.city].filter(Boolean).join(", ")
  );
  const [reason, setReason] = React.useState("damaged");
  const { error, review } = useCardReview(navigation, bank);

  const previewCard = { type, status: "Requested", last4: "0000" };

  return (
    <BankingScreen
      title={
        replacing
          ? "Replace physical card"
          : type === "virtual"
            ? "New virtual card"
            : "New physical card"
      }
      footer={
        <AppButton
          title="Review request"
          iconRight="arrow-forward"
          onPress={() =>
            review({
              action: replacing ? "replace" : type,
              cardId: replacing,
              ...(replacing ? { reason } : {}),
              ...(type === "physical" ? { address: address.trim() } : {}),
            })
          }
        />
      }
    >
      <PaymentCard card={previewCard} holder={user.fullName} />
      <Card style={bankStyles.group}>
        <SectionHeading title={option.title} subtitle={option.subtitle} />
        <DetailRows
          rows={[
            ["Cardholder", user.fullName],
            ["Account", user.accountType],
            ["Currency", "EUR"],
            ["Issuance fee", "€0,00"],
            ["Daily limit", formatCurrency(type === "virtual" ? 250 : 500)],
            [
              "Availability",
              type === "virtual"
                ? "After PIN confirmation"
                : "Subject to issuance review",
            ],
          ]}
        />
        {type === "physical" ? (
          <TextField
            label="Delivery address"
            placeholder="Street, number, postal code and city"
            value={address}
            onChangeText={setAddress}
            maxLength={220}
            multiline
          />
        ) : null}
      </Card>

      {replacing ? (
        <>
          <SectionHeading title="Reason for replacement" />
          <ChoiceList
            selected={reason}
            onSelect={setReason}
            options={REPLACEMENT_REASONS}
          />
          <InfoBox
            tone="warning"
            title="Existing card will be cancelled"
            text="Requesting a replacement permanently cancels your current card and removes its mobile payment link."
          />
        </>
      ) : null}

      {error ? <InfoBox tone="warning" text={error} /> : null}

      <InfoBox
        text={
          type === "virtual"
            ? "The virtual card is created in your account after PIN confirmation. It has no physical delivery."
            : "The physical card application is recorded as a request. Issuance and delivery require the card service."
        }
      />
    </BankingScreen>
  );
}
