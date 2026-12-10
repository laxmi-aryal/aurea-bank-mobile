import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import {
  BankingScreen,
  ChoiceList,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import PaymentCard from "../components/PaymentCard";
import { useBank } from "../context/BankContext";
import { useCardReview } from "../hooks/useCardReview";
import { Colors, Radius, Spacing } from "../theme";
import { CARD_LIMITS } from "../utils/cards";
import { formatCurrency } from "../utils/format";

export default function CardControls({ navigation, route }) {
  const { bank, user } = useBank();
  const card = bank.cards.find((c) => c.id === route.params?.cardId);
  const { error, review } = useCardReview(navigation, bank);
  const [confirmCancel, setConfirmCancel] = React.useState(false);

  if (!card || card.status === "Cancelled") {
    return (
      <BankingScreen title="Card controls">
        <InfoBox text="Card is no longer available." />
      </BankingScreen>
    );
  }

  const issued = ["Active", "Frozen"].includes(card.status);

  return (
    <BankingScreen title="Card controls">
      <PaymentCard card={card} holder={user.fullName} compact />

      {issued ? (
        <>
          <SectionHeading
            title="Payment controls"
            subtitle="Choose how your card can be used."
          />
          <ChoiceList
            options={[
              {
                id: "online",
                title: "Online payments",
                icon: "globe-outline",
                trailing: card.online ? "On" : "Off",
              },
              ...(card.type === "physical"
                ? [
                    {
                      id: "contactless",
                      title: "Contactless payments",
                      icon: "radio-outline",
                      trailing: card.contactless ? "On" : "Off",
                    },
                  ]
                : []),
              {
                id: "international",
                title: "International payments",
                icon: "airplane-outline",
                trailing: card.international ? "On" : "Off",
              },
            ]}
            onSelect={(preference) =>
              review({
                action: "preferences",
                cardId: card.id,
                preference,
                enabled: !card[preference],
              })
            }
          />

          <SectionHeading
            title="Daily spending limit"
            subtitle="Select a new limit and confirm with your banking PIN."
          />
          <View style={styles.chips}>
            {CARD_LIMITS.map((limit) => (
              <Pressable
                key={limit}
                accessibilityRole="radio"
                accessibilityState={{ checked: card.dailyLimit === limit }}
                onPress={() => {
                  if (limit !== card.dailyLimit) {
                    review({ action: "limit", cardId: card.id, limit });
                  }
                }}
                style={[styles.chip, card.dailyLimit === limit && styles.chosen]}
              >
                <Text style={bankStyles.link}>{formatCurrency(limit)}</Text>
              </Pressable>
            ))}
          </View>

          <SectionHeading title="Lost or damaged card" />
          {card.type === "physical" ? (
            <AppButton
              title="Request replacement"
              icon="refresh-outline"
              variant="outline"
              onPress={() =>
                navigation.navigate("CardApplication", {
                  type: "physical",
                  replaceId: card.id,
                })
              }
            />
          ) : null}
          <AppButton
            title={card.status === "Frozen" ? "Unfreeze card" : "Freeze card"}
            variant="outline"
            icon="snow-outline"
            onPress={() =>
              review({
                action: card.status === "Frozen" ? "unfreeze" : "freeze",
                cardId: card.id,
              })
            }
          />
        </>
      ) : null}

      {confirmCancel ? (
        <Card style={bankStyles.group}>
          <SectionHeading
            title={
              issued
                ? "Permanently cancel this card?"
                : "Cancel this application?"
            }
            subtitle="The card cannot be used again. Linked mobile payment access will be removed."
          />
          <AppButton
            title="Review cancellation"
            variant="danger"
            onPress={() => review({ action: "close", cardId: card.id })}
          />
          <AppButton
            title="Keep card"
            variant="ghost"
            onPress={() => setConfirmCancel(false)}
          />
        </Card>
      ) : (
        <AppButton
          title={
            issued ? "Cancel card permanently" : "Cancel card application"
          }
          variant="danger"
          icon="close-circle-outline"
          onPress={() => setConfirmCancel(true)}
        />
      )}

      {error ? <InfoBox tone="warning" text={error} /> : null}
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
