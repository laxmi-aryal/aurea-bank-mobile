import * as React from "react";
import CredentialForm from "../components/CredentialForm";

export default function ChangePassword({ navigation }) {
  return <CredentialForm navigation={navigation} mode="password" />;
}
