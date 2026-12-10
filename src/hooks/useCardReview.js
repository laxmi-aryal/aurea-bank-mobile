import * as React from "react";
import { newOperation, validateOperation } from "../utils/banking";

export function useCardReview(navigation, bank) {
  const [error, setError] = React.useState("");

  const review = (details) => {
    const operation = newOperation({ kind: "card", ...details });
    const problem = validateOperation(operation, bank);
    setError(problem || "");
    if (!problem) navigation.navigate("OperationReview", { operation });
  };

  return { error, review };
}
