import * as React from "react";
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useBank } from "../context/BankContext";
import AccountRecovery from "../screens/AccountRecovery";
import AccountSettings from "../screens/AccountSettings";
import AccountSubmitted from "../screens/AccountSubmitted";
import CardApplication from "../screens/CardApplication";
import CardControls from "../screens/CardControls";
import CardDetails from "../screens/CardDetails";
import Cards from "../screens/Cards";
import ChangePassword from "../screens/ChangePassword";
import ChangePin from "../screens/ChangePin";
import ConfirmOperation from "../screens/ConfirmOperation";
import CreateAccount from "../screens/CreateAccount";
import Dashboard from "../screens/Dashboard";
import Deposit from "../screens/Deposit";
import EditContact from "../screens/EditContact";
import Help from "../screens/Help";
import IdentityCapture from "../screens/IdentityCapture";
import IdentityConfirmation from "../screens/IdentityConfirmation";
import JoinUs from "../screens/JoinUs";
import LoanApplication from "../screens/LoanApplication";
import LoanCalculatorScreen from "../screens/LoanCalculatorScreen";
import Loans from "../screens/Loans";
import Login from "../screens/Login";
import Notifications from "../screens/Notifications";
import OperationReview from "../screens/OperationReview";
import Payments from "../screens/Payments";
import PersonalInformation from "../screens/PersonalInformation";
import Profile from "../screens/Profile";
import ProfilePhoto from "../screens/ProfilePhoto";
import ProfilePhotoCamera from "../screens/ProfilePhotoCamera";
import QRTransfer from "../screens/QRTransfer";
import QuickPay from "../screens/QuickPay";
import Receipt from "../screens/Receipt";
import SecuritySettings from "../screens/SecuritySettings";
import SignupDocuments from "../screens/SignupDocuments";
import Terms from "../screens/Terms";
import TransactionDetail from "../screens/TransactionDetail";
import TransactionHistory from "../screens/TransactionHistory";
import Transfer from "../screens/Transfer";
import Welcome from "../screens/Welcome";
import { Colors } from "../theme";

const Stack = createNativeStackNavigator();

const TAB_SCREEN_OPTIONS = {
  animation: "none",
  gestureEnabled: false,
};

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary,
    background: Colors.background,
  },
};

export default function RootNavigator() {
  const { isSignedIn, showVerificationNotice } = useBank();

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        {isSignedIn ? (
          showVerificationNotice ? (
            <Stack.Screen
              name="AccountSubmitted"
              component={AccountSubmitted}
            />
          ) : (
            <>
            <Stack.Screen
              name="Dashboard"
              component={Dashboard}
              options={TAB_SCREEN_OPTIONS}
            />
            <Stack.Screen name="Notifications" component={Notifications} />
            <Stack.Screen name="Deposit" component={Deposit} />
            <Stack.Screen name="Transfer" component={Transfer} />
            <Stack.Screen
              name="Loans"
              component={Loans}
              options={TAB_SCREEN_OPTIONS}
            />
            <Stack.Screen
              name="LoanCalculator"
              component={LoanCalculatorScreen}
            />
            <Stack.Screen name="LoanApplication" component={LoanApplication} />
            <Stack.Screen
              name="Cards"
              component={Cards}
              options={TAB_SCREEN_OPTIONS}
            />
            <Stack.Screen name="CardApplication" component={CardApplication} />
            <Stack.Screen name="CardDetails" component={CardDetails} />
            <Stack.Screen name="CardControls" component={CardControls} />
            <Stack.Screen name="QuickPay" component={QuickPay} />
            <Stack.Screen
              name="Payments"
              component={Payments}
              options={TAB_SCREEN_OPTIONS}
            />
            <Stack.Screen name="Help" component={Help} />
            <Stack.Screen name="QRTransfer" component={QRTransfer} />
            <Stack.Screen name="OperationReview" component={OperationReview} />
            <Stack.Screen
              name="ConfirmOperation"
              component={ConfirmOperation}
            />
            <Stack.Screen name="Receipt" component={Receipt} />
            <Stack.Screen
              name="TransactionDetail"
              component={TransactionDetail}
            />
            <Stack.Screen
              name="TransactionHistory"
              component={TransactionHistory}
            />
            <Stack.Screen
              name="Profile"
              component={Profile}
              options={TAB_SCREEN_OPTIONS}
            />
            <Stack.Screen
              name="PersonalInformation"
              component={PersonalInformation}
            />
            <Stack.Screen name="EditContact" component={EditContact} />
            <Stack.Screen name="ProfilePhoto" component={ProfilePhoto} />
            <Stack.Screen
              name="ProfilePhotoCamera"
              component={ProfilePhotoCamera}
            />
            <Stack.Screen name="AccountSettings" component={AccountSettings} />
            <Stack.Screen
              name="SecuritySettings"
              component={SecuritySettings}
            />
            <Stack.Screen name="ChangePassword" component={ChangePassword} />
            <Stack.Screen name="ChangePin" component={ChangePin} />
            </>
          )
        ) : (
          <>
            <Stack.Screen name="Welcome" component={Welcome} />
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="AccountRecovery" component={AccountRecovery} />
            <Stack.Screen name="SignUpPersonal" component={JoinUs} />
            <Stack.Screen name="SignupDocuments" component={SignupDocuments} />
            <Stack.Screen name="SignUpSecurity" component={CreateAccount} />
            <Stack.Screen
              name="IdentityConfirmation"
              component={IdentityConfirmation}
            />
            <Stack.Screen name="IdentityCapture" component={IdentityCapture} />
            <Stack.Screen name="Terms" component={Terms} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
