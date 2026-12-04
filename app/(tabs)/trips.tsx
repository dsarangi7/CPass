import { router } from "expo-router";
import { useVault } from "../../src/vault";
import { Screen, Button, Box, Note } from "../../src/ui";
export default function Trips() {
  const d = useVault((s) => s.data);
  return (
    <Screen title="Trips">
      {!d.trips.length && <Note>Your confirmed journeys appear here.</Note>}
      {d.trips.map((t) => (
        <Box key={t.id}>
          <Note>
            {t.route} · {t.date}
          </Note>
          <Button
            label="Open prepared details"
            onPress={() =>
              router.push({ pathname: "/card", params: { id: t.id } })
            }
          />
          <Button
            label="Reuse journey"
            onPress={() =>
              router.push({ pathname: "/prepare", params: { repeat: t.id } })
            }
          />
        </Box>
      ))}
    </Screen>
  );
}
