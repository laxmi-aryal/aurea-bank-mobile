import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import {
  BankingScreen,
  ChoiceList,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import { HELP_FAQS, HELP_TOPICS } from "../mocks/help";
import { Colors, Fonts, Spacing } from "../theme";
import { formatShortDate } from "../utils/format";

const QUICK_LINKS = [
  {
    id: "Payments",
    title: "Manage academic payments",
    icon: "school-outline",
  },
  { id: "Loans", title: "Academic financing", icon: "cash-outline" },
  {
    id: "Deposit",
    title: "Add money to your account",
    icon: "wallet-outline",
  },
  {
    id: "QRTransfer",
    title: "Scan or receive a QR payment",
    icon: "qr-code-outline",
  },
];

export default function Help({ navigation }) {
  const { bank, submitTicket } = useBank();
  const [openQuestion, setOpenQuestion] = React.useState(null);
  const [query, setQuery] = React.useState("");
  const [topic, setTopic] = React.useState(HELP_TOPICS[0]);
  const [message, setMessage] = React.useState("");
  const [error, setError] = React.useState("");
  const [submitted, setSubmitted] = React.useState(null);
  const [expandedTicket, setExpandedTicket] = React.useState(null);
  const [sending, setSending] = React.useState(false);

  const handleSend = async () => {
    if (sending) return;
    if (message.trim().length < 10) {
      setError("Please describe your question in at least 10 characters.");
      return;
    }
    setSending(true);
    try {
      const ticket = await submitTicket({ topic, message: message.trim() });
      setSubmitted(ticket.id);
      setMessage("");
      setError("");
    } catch {
      setError("Could not send support request. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const filteredFaqs = HELP_FAQS.filter(([question, answer]) =>
    `${question} ${answer}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <BankingScreen navigation={navigation} title="Help & support">
      <SectionHeading
        title="How can we help?"
        subtitle="Aurea Bank · Aurea University community"
      />
      <ChoiceList
        options={QUICK_LINKS}
        onSelect={(route) => navigation.navigate(route)}
      />

      <SectionHeading title="Frequently asked questions" />
      <TextField
        icon="search-outline"
        placeholder="Search help topics"
        value={query}
        onChangeText={setQuery}
      />
      <Card padded={false}>
        {filteredFaqs.length ? (
          filteredFaqs.map(([question, answer], index) => (
            <View
              key={question}
              style={[styles.faq, index > 0 && styles.divider]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: openQuestion === question }}
                style={styles.row}
                onPress={() =>
                  setOpenQuestion(openQuestion === question ? null : question)
                }
              >
                <Text style={styles.question}>{question}</Text>
                <Ionicons
                  name={
                    openQuestion === question ? "chevron-up" : "chevron-down"
                  }
                  color={Colors.primary}
                  size={20}
                />
              </Pressable>
              {openQuestion === question ? (
                <Text style={bankStyles.body}>{answer}</Text>
              ) : null}
            </View>
          ))
        ) : (
          <View style={styles.faq}>
            <Text style={bankStyles.body}>
              No matching questions. You can send a support request below.
            </Text>
          </View>
        )}
      </Card>

      <SectionHeading
        title="Contact support"
        subtitle="Choose a topic and describe how we can help."
      />
      <ChoiceList
        options={HELP_TOPICS.map((title) => ({
          id: title,
          title,
          icon: "chatbubble-ellipses-outline",
        }))}
        selected={topic}
        onSelect={setTopic}
      />
      <Card style={bankStyles.group}>
        <TextField
          label="Your message"
          multiline
          numberOfLines={4}
          placeholder="Tell us how we can help..."
          value={message}
          onChangeText={(value) => {
            setMessage(value);
            setError("");
            setSubmitted(null);
          }}
          maxLength={500}
          inputStyle={styles.textarea}
          error={error}
        />
        <AppButton
          title="Submit support request"
          icon="send-outline"
          loading={sending}
          onPress={handleSend}
        />
      </Card>

      {submitted ? (
        <InfoBox
          tone="success"
          title="Request created"
          text={`Your request ${submitted} has been added to your support history.`}
        />
      ) : null}

      <SectionHeading title="Your support requests" />
      {bank.tickets.length ? (
        <Card padded={false}>
          {bank.tickets.map((ticket, index) => (
            <View
              key={ticket.id}
              style={[styles.faq, index > 0 && styles.divider]}
            >
              <Pressable
                accessibilityRole="button"
                style={styles.row}
                onPress={() =>
                  setExpandedTicket(
                    expandedTicket === ticket.id ? null : ticket.id
                  )
                }
              >
                <View style={styles.ticketCopy}>
                  <Text style={styles.question}>{ticket.topic}</Text>
                  <Text style={bankStyles.body}>
                    {ticket.id} · {formatShortDate(ticket.date)}
                  </Text>
                </View>
                <Text style={bankStyles.link}>{ticket.status}</Text>
                <Ionicons
                  name="chevron-down"
                  size={16}
                  color={Colors.primary}
                />
              </Pressable>
              {expandedTicket === ticket.id ? (
                <Text style={bankStyles.body}>{ticket.message}</Text>
              ) : null}
            </View>
          ))}
        </Card>
      ) : (
        <Card>
          <Text style={bankStyles.body}>
            No support requests in this session.
          </Text>
        </Card>
      )}
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  faq: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  ticketCopy: {
    flex: 1,
  },
  question: {
    flex: 1,
    color: Colors.text,
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
  textarea: {
    minHeight: 90,
    textAlignVertical: "top",
  },
});
