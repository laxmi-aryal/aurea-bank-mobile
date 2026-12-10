import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import { BankingScreen, DetailRows, bankStyles } from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import { useBank } from "../context/BankContext";
import { Colors, Fonts } from "../theme";
import { operationDetails, validateOperation } from "../utils/banking";
import { formatCurrency } from "../utils/format";

export default function OperationReview({ navigation, route }) {
  const { bank, user } = useBank();
  const operation = route.params?.operation;
  const details = operation && operationDetails(operation, bank);
  const error = validateOperation(operation, bank);

  return (
    <BankingScreen
      title="Review operation"
      footer={
        <AppButton
          title="Confirm with PIN"
          icon="lock-closed-outline"
          disabled={!!error}
          onPress={() =>
            navigation.navigate("ConfirmOperation", { operation })
          }
        />
      }
    >
      {details ? (
        <>
          <View style={styles.reviewHero}>
            <View style={styles.roundIcon}>
              <Ionicons
                name="lock-closed-outline"
                size={22}
                color={Colors.primary}
              />
            </View>
            <Text style={styles.kicker}>{details.title}</Text>
            <Text
              style={styles.amount}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {details.amount == null
                ? details.subject
                : formatCurrency(details.amount)}
            </Text>
            <Text style={bankStyles.body}>Review and confirm</Text>
          </View>

          <Card style={bankStyles.group}>
            <DetailRows
              rows={[
                ...details.rows,
                ["Account", user.fullName],
                ["Fee", "€0,00"],
                ...(details.direction
                  ? [
                      [
                        "Balance after",
                        formatCurrency(
                          bank.balance + details.direction * details.amount
                        ),
                      ],
                    ]
                  : []),
              ]}
            />
          </Card>

          <InfoBox
            icon="shield-checkmark-outline"
            title="Confirm your details"
            text="Review these details before authorizing the operation with your banking PIN."
          />
        </>
      ) : null}

      {error ? <InfoBox tone="warning" text={error} /> : null}
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  amount: {
    fontFamily: Fonts.bold,
    fontSize: 37,
    color: Colors.text,
    letterSpacing: -1.2,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  reviewHero: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 16,
  },
  roundIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.primaryTint,
    alignItems: "center",
    justifyContent: "center",
  },
  kicker: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.primary,
  },
});
