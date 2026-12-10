import * as React from "react";
import AppButton from "../components/AppButton";
import { BankingScreen } from "../components/BankingScreen";
import LoanCalculator from "../components/LoanCalculator";
import { parseAmount } from "../utils/banking";
import { loanProduct, loanQuote } from "../utils/loans";

export default function LoanCalculatorScreen({ navigation }) {
  const [productId, setProductId] = React.useState("tuition");
  const [amount, setAmount] = React.useState("500");
  const [months, setMonths] = React.useState(12);

  const quote = loanQuote(loanProduct(productId), parseAmount(amount), months);

  return (
    <BankingScreen
      title="Loan calculator"
      footer={
        <AppButton
          title="Apply with this estimate"
          disabled={!quote}
          onPress={() =>
            navigation.navigate("LoanApplication", {
              productId,
              amount,
              months,
            })
          }
        />
      }
    >
      <LoanCalculator
        productId={productId}
        setProductId={setProductId}
        amount={amount}
        setAmount={setAmount}
        months={months}
        setMonths={setMonths}
        quote={quote}
      />
    </BankingScreen>
  );
}
