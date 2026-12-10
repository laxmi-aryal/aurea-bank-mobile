import * as React from "react";
import { AppState } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import AppButton from "../components/AppButton";
import { BankingScreen, DetailRows, bankStyles } from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import PaymentCard from "../components/PaymentCard";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import { maskedCardNumber } from "../utils/cards";

export default function CardDetails({ navigation, route }) {
  const { bank, user, verifyPin, hasPin } = useBank();
  const card = bank.cards.find((c) => c.id === route.params?.cardId);
  const [pin, setPin] = React.useState("");
  const [revealed, setRevealed] = React.useState(false);
  const [error, setError] = React.useState("");
  const [attempts, setAttempts] = React.useState(0);
  const [locked, setLocked] = React.useState(false);
  const focused = useIsFocused();

  const hide = () => {
    setRevealed(false);
    setPin("");
  };

  React.useEffect(() => {
    if (!focused) hide();
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") hide();
    });
    return () => sub.remove();
  }, [focused]);

  React.useEffect(() => {
    if (!revealed) return;
    const timer = setTimeout(hide, 30000);
    return () => clearTimeout(timer);
  }, [revealed]);

  React.useEffect(() => {
    if (!locked) return;
    const timer = setTimeout(() => {
      setLocked(false);
      setAttempts(0);
      setError("");
    }, 30000);
    return () => clearTimeout(timer);
  }, [locked]);

  if (!card || !["Active", "Frozen"].includes(card.status)) {
    return (
      <BankingScreen title="Card details">
        <InfoBox text="Card details are unavailable." />
      </BankingScreen>
    );
  }

  const handleReveal = () => {
    if (locked) return;
    if (!verifyPin(pin)) {
      setPin("");
      const next = attempts + 1;
      setAttempts(next);
      if (next >= 3) {
        setLocked(true);
        setError("Too many attempts. Try again in 30 seconds.");
      } else {
        setError("Incorrect banking PIN.");
      }
      return;
    }
    setAttempts(0);
    setError("");
    setPin("");
    setRevealed(true);
  };

  return (
    <BankingScreen title="Card details">
      <PaymentCard card={card} holder={user.fullName} reveal={revealed} />
      <Card style={bankStyles.group}>
        <DetailRows
          rows={[
            ["Cardholder", user.fullName],
            ["Card number", revealed ? card.number : maskedCardNumber(card)],
            ["Expiry date", card.expiry],
            ["Security code", revealed ? card.securityCode : "•••"],
            ["Card status", card.status],
          ]}
        />
        {revealed ? (
          <AppButton
            title="Hide card details"
            variant="outline"
            icon="eye-off-outline"
            onPress={hide}
          />
        ) : hasPin ? (
          <>
            <TextField
              label="Banking PIN"
              placeholder="4-digit PIN"
              secure
              keyboardType="number-pad"
              maxLength={4}
              value={pin}
              onChangeText={(value) => {
                setPin(value.replace(/\D/g, ""));
                if (!locked) setError("");
              }}
              error={error}
            />
            <AppButton
              title="Reveal card details"
              icon="lock-closed-outline"
              disabled={pin.length !== 4 || locked}
              onPress={handleReveal}
            />
          </>
        ) : (
          <AppButton
            title="Set banking PIN"
            onPress={() => navigation.navigate("ChangePin")}
          />
        )}
      </Card>
      <InfoBox
        icon="shield-checkmark-outline"
        title="Keep card details private"
        text="Details are hidden again after 30 seconds or when leaving this screen."
      />
    </BankingScreen>
  );
}
