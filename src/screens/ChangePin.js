import * as React from "react";
import CredentialForm from "../components/CredentialForm";

export default function ChangePin({ navigation, route }) {
  return (
    <CredentialForm
      navigation={navigation}
      mode="pin"
      reset={!!route.params?.reset}
    />
  );
}
