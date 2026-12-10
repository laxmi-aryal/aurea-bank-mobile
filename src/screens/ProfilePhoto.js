import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import AppButton from "../components/AppButton";
import { BankingScreen, bankStyles } from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import ProfileAvatar from "../components/ProfileAvatar";
import { useBank } from "../context/BankContext";
import { Spacing } from "../theme";
import { pickProfilePhoto } from "../utils/pickProfilePhoto";

export default function ProfilePhoto({ navigation, route }) {
  const { user, updateProfilePhoto } = useBank();
  const [photo, setPhoto] = React.useState(user.photo);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const busy = React.useRef(false);

  React.useEffect(() => {
    if (route.params?.capturedUri) {
      setPhoto(route.params.capturedUri);
      setError("");
      navigation.setParams({ capturedUri: undefined });
    }
  }, [route.params?.capturedUri, navigation]);

  const handleChoose = async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError("");
    try {
      const uri = await pickProfilePhoto();
      if (uri) {
        await Image.loadAsync(uri, { maxWidth: 512, maxHeight: 512 });
        setPhoto(uri);
      }
    } catch (err) {
      setError(
        err.message || "Could not open that image. Try another photo."
      );
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };

  const handleSave = () => {
    updateProfilePhoto(photo);
    navigation.goBack();
  };

  return (
    <BankingScreen
      title="Profile photo"
      footer={
        <AppButton
          title="Save photo"
          icon="checkmark-outline"
          disabled={loading || photo === user.photo}
          onPress={handleSave}
        />
      }
    >
      <Card style={bankStyles.group}>
        <View style={styles.preview}>
          <ProfileAvatar user={{ ...user, photo }} size={130} />
          <Text style={bankStyles.title}>{user.fullName}</Text>
          <Text style={bankStyles.body}>
            Your photo appears on your profile and account overview.
          </Text>
        </View>
        <AppButton
          title="Choose photo"
          variant="outline"
          icon="image-outline"
          loading={loading}
          onPress={handleChoose}
        />
        <AppButton
          title="Take photo"
          variant="outline"
          icon="camera-outline"
          disabled={loading}
          onPress={() => navigation.navigate("ProfilePhotoCamera")}
        />
        {photo ? (
          <AppButton
            title="Remove photo"
            variant="danger"
            icon="trash-outline"
            disabled={loading}
            onPress={() => {
              setPhoto(null);
              setError("");
            }}
          />
        ) : null}
      </Card>

      {error ? <InfoBox tone="warning" text={error} /> : null}
      <InfoBox
        title="Photo requirements"
        text="Choose a clear JPG, PNG or WebP image up to 5 MB. Your profile photo is separate from your identity information."
      />
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  preview: {
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
});
