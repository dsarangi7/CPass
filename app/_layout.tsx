import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { lock, unlock, useVault } from "../src/vault";
import { Screen, Note, Button } from "../src/ui";
export default function Root() {
  const open = useVault((s) => s.open);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "background" && useVault.getState().open) lock();
    });
    return () => sub.remove();
  }, []);
  return (
    <SafeAreaProvider>
      {open ? (
        <Stack
          screenOptions={{
            headerBackButtonDisplayMode: "minimal",
            headerTitle: "BorderPass",
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      ) : (
        <Screen
          title="BorderPass"
          footer={
            <Button
              primary
              label={busy ? "Unlocking…" : "Unlock travel vault"}
              onPress={async () => {
                if (busy) return;
                setBusy(true);
                try {
                  await unlock();
                } finally {
                  setBusy(false);
                }
              }}
            />
          }
        >
          <Note>
            Your travellers, journeys and confirmations stay on this device.
          </Note>
        </Screen>
      )}
    </SafeAreaProvider>
  );
}
