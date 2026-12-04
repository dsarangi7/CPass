import { ReactNode } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
export const useColors = () =>
  useColorScheme() === "dark"
    ? {
        bg: "#10263D",
        card: "#1C3854",
        text: "#FFFFFF",
        muted: "#BDD0DE",
        line: "#42596C",
        accent: "#83DFCE",
      }
    : {
        bg: "#F5F7FA",
        card: "#FFFFFF",
        text: "#142132",
        muted: "#536679",
        line: "#D9E2E7",
        accent: "#006D63",
      };
export function Screen({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const c = useColors();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 20, gap: 14 }}
        >
          <Text
            accessibilityRole="header"
            style={{ fontSize: 32, fontWeight: "800", color: c.text }}
          >
            {title}
          </Text>
          {children}
        </ScrollView>
        {footer && (
          <View style={{ paddingHorizontal: 20, paddingVertical: 8 }}>
            {footer}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Note({ children }: { children: ReactNode }) {
  return (
    <Text style={{ fontSize: 16, lineHeight: 23, color: useColors().muted }}>
      {children}
    </Text>
  );
}
export function Box({ children }: { children: ReactNode }) {
  const c = useColors();
  return (
    <View
      style={{
        backgroundColor: c.card,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: c.line,
        padding: 16,
        gap: 10,
      }}
    >
      {children}
    </View>
  );
}
export function Button({
  label,
  onPress,
  primary = false,
}: {
  label: string;
  onPress: () => unknown;
  primary?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        Promise.resolve()
          .then(onPress)
          .catch((e) => Alert.alert("BorderPass", String(e.message || e)))
      }
      style={({ pressed }) => ({
        minHeight: 48,
        justifyContent: "center",
        paddingHorizontal: 15,
        borderRadius: 12,
        backgroundColor: primary ? "#102F49" : c.card,
        borderWidth: 1,
        borderColor: primary ? "#476177" : c.line,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: primary ? "white" : c.text,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Input({
  label,
  value,
  set,
  secret = false,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  secret?: boolean;
}) {
  const c = useColors();
  return (
    <View style={{ gap: 5 }}>
      <Note>{label}</Note>
      <TextInput
        accessibilityLabel={label}
        secureTextEntry={secret}
        autoCorrect={false}
        value={value}
        onChangeText={set}
        style={{
          minHeight: 48,
          fontSize: 17,
          padding: 10,
          color: c.text,
          backgroundColor: c.card,
          borderColor: c.line,
          borderWidth: 1,
          borderRadius: 10,
        }}
      />
    </View>
  );
}
