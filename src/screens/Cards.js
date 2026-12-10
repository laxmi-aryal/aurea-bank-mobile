import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import {
  ActionGrid,
  ActivityList,
  BankingScreen,
  ChoiceList,
  DetailRows,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import PaymentCard from "../components/PaymentCard";
import { useBank } from "../context/BankContext";
import { useCardReview } from "../hooks/useCardReview";
import { Colors, Radius, Spacing } from "../theme";
import { CARD_OPTIONS, cardLabel } from "../utils/cards";
import { formatCurrency } from "../utils/format";

export default function Cards({ navigation, route }) {
  const { bank, user } = useBank();
  const cards = bank.cards.filter((c) => c.status !== "Cancelled");
  const [selected, setSelected] = React.useState(
    route.params?.cardId || cards[0]?.id
  );
  const card = cards.find((c) => c.id === selected) || cards[cards.length - 1];
  const { error, review } = useCardReview(navigation, bank);

  return (
    <BankingScreen title="My cards" navigation={navigation} tab="Cards">
      <SectionHeading
        title="Your cards"
        subtitle="Manage your physical and virtual debit cards."
      />

      {card ? (
        <>
          {cards.length > 1 ? (
            <View style={styles.chips}>
              {cards.map((c) => (
                <Pressable
                  key={c.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: c.id === card.id }}
                  accessibilityLabel={cardLabel(c)}
                  onPress={() => setSelected(c.id)}
                  style={[styles.chip, c.id === card.id && styles.chosen]}
                >
                  <Text style={bankStyles.link}>{cardLabel(c)}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <PaymentCard card={card} holder={user.fullName} />

          {card.status !== "Requested" ? (
            <>
              <ActionGrid
                actions={[
                  {
                    label: "Details",
                    accessibilityLabel: "View card details",
                    icon: "eye-outline",
                    onPress: () =>
                      navigation.navigate("CardDetails", { cardId: card.id }),
                  },
                  {
                    label: card.status === "Frozen" ? "Unfreeze" : "Freeze",
                    accessibilityLabel:
                      card.status === "Frozen" ? "Unfreeze card" : "Freeze card",
                    icon: "snow-outline",
                    onPress: () =>
                      review({
                        action:
                          card.status === "Frozen" ? "unfreeze" : "freeze",
                        cardId: card.id,
                      }),
                  },
                  {
                    label: "Controls",
                    accessibilityLabel: "Card controls & limits",
                    icon: "options-outline",
                    onPress: () =>
                      navigation.navigate("CardControls", { cardId: card.id }),
                  },
                ]}
              />
              <Card>
                <DetailRows
                  rows={[
                    ["Status", card.status],
                    ["Linked account", user.accountType],
                    ["Daily spending limit", formatCurrency(card.dailyLimit)],
                  ]}
                />
              </Card>
            </>
          ) : (
            <Card style={bankStyles.group}>
              <DetailRows
                rows={[
                  ["Status", card.status],
                  ["Delivery address", card.address],
                ]}
              />
              <InfoBox
                title="Awaiting card issuance"
                text="Card details and controls become available after issuance."
              />
              <AppButton
                title="Cancel application"
                variant="outline"
                onPress={() =>
                  navigation.navigate("CardControls", { cardId: card.id })
                }
              />
            </Card>
          )}
        </>
      ) : (
        <InfoBox
          title="No cards yet"
          text="Choose a virtual debit card or apply for a physical Campus Debit card."
        />
      )}

      {error ? <InfoBox tone="warning" text={error} /> : null}

      <SectionHeading
        title="Get a card"
        subtitle="Choose the card that suits your campus life."
      />
      <ChoiceList
        options={CARD_OPTIONS.map((item) => ({
          ...item,
          title:
            item.id === "virtual"
              ? "Add virtual card"
              : "Apply for a physical card",
        }))}
        onSelect={(type) => navigation.navigate("CardApplication", { type })}
      />

      <SectionHeading title="Mobile payments" />
      <ChoiceList
        options={[
          {
            id: "QuickPay",
            title: "QuickPay",
            subtitle: bank.quickPay.cardId
              ? "Linked instant mobile payment service"
              : "Link your phone and card",
            icon: "phone-portrait-outline",
          },
        ]}
        onSelect={() => navigation.navigate("QuickPay")}
      />

      {card ? (
        <>
          <SectionHeading
            title="Recent card payments"
            subtitle={cardLabel(card)}
          />
          <ActivityList
            items={bank.receipts.filter(
              (r) =>
                r.kind === "quickpay" &&
                r.action === "send" &&
                r.cardId === card.id
            )}
            empty="Card payments will appear here."
            onSelect={(id) => navigation.navigate("Receipt", { id })}
          />
        </>
      ) : null}

      <SectionHeading title="Card activity" />
      <ActivityList
        items={bank.receipts.filter((r) => r.kind === "card")}
        empty="Card requests and changes will appear here."
        onSelect={(id) => navigation.navigate("Receipt", { id })}
      />
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  chip: {
    flexGrow: 1,
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chosen: {
    backgroundColor: Colors.primaryTint,
    borderColor: Colors.primary,
  },
});
