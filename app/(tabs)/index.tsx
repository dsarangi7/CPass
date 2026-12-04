import { useState } from "react";
import { router } from "expo-router";
import { Settings } from "lucide-react-native";
import { Alert, Linking, Pressable, Text } from "react-native";
import { change, useVault } from "../../src/vault";
import { routes, today } from "../../src/model";
import { Screen, Box, Button, Note, useColors } from "../../src/ui";
export default function Home() {
  const d = useVault((s) => s.data),
    p = d.profiles.find((p) => p.id === d.active),
    last = d.trips[0],
    c = useColors();
  const [switching, switchProfiles] = useState(false);
  const prepare = (route?: string, id?: string) =>
    router.push(
      p
        ? {
            pathname: "/prepare",
            params: { route: route || d.favourite || "", repeat: id || "" },
          }
        : "/profile",
    );
  return (
    <Screen
      title="BorderPass"
      footer={
        <Button
          primary
          label={
            last
              ? "Repeat last trip"
              : p
                ? "Prepare arrival card"
                : "Add your first traveller"
          }
          onPress={() => prepare(last?.route, last?.id)}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Settings"
        style={{ alignSelf: "flex-end", minWidth: 48, minHeight: 48 }}
        onPress={() => router.push("/settings")}
      >
        <Settings color={c.text} />
      </Pressable>
      <Box>
        <Note>{p?.name || "No traveller selected"}</Note>
        {d.profiles.length > 1 && (
          <Button
            label="Switch traveller"
            onPress={() => switchProfiles(!switching)}
          />
        )}
        {switching &&
          d.profiles.map((person) => (
            <Button
              key={person.id}
              label={person.name}
              primary={person.id === d.active}
              onPress={() => {
                change((state) => ({ ...state, active: person.id }));
                switchProfiles(false);
              }}
            />
          ))}
        {p && [p.expiry, p.validTo].some((v) => v && v < today()) && (
          <Note>Check expired travel documents before departure.</Note>
        )}
      </Box>
      <Note>Returning to mainland China</Note>
      {Object.keys(routes).map((r) => (
        <Button key={r} label={r} onPress={() => prepare(r)} />
      ))}
      {last && (
        <Button label="Prepare new arrival card" onPress={() => prepare()} />
      )}
      {d.receipts.some((r) => r.person === d.active) && (
        <Button
          label="View saved confirmation"
          onPress={() => router.push("/wallet")}
        />
      )}
      <Pressable
        accessibilityRole="link"
        onPress={() => {
          Linking.openURL("https://beian.mps.gov.cn/").catch(() =>
            Alert.alert("Could not open registration website"),
          );
        }}
        style={{ alignItems: "center", justifyContent: "center", minHeight: 48, marginVertical: 10 }}
      >
        <Text style={{ fontSize: 14, color: c.muted }}>粤ICP备2025451734号-1</Text>
      </Pressable>
    </Screen>
  );
}
