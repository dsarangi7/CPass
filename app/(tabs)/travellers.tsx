import { router } from "expo-router";
import { useVault, change } from "../../src/vault";
import { Screen, Box, Button, Note } from "../../src/ui";
import { today, copyFields } from "../../src/model";
export default function Travellers() {
  const d = useVault((s) => s.data);
  return (
    <Screen
      title="Travellers"
      footer={
        <Button
          primary
          label="Add traveller"
          onPress={() => router.push("/profile")}
        />
      }
    >
      {d.profiles.map((p) => (
        <Box key={p.id}>
          <Note>
            {p.name} {p.id === d.active ? "· Default" : ""}
          </Note>
          <Note>
            {p.group} {p.passport ? "•••• " + p.passport.slice(-3) : ""}
          </Note>
          <Note>
            {copyFields.filter((k) => p[k]).length} of {copyFields.length}{" "}
            preparation fields filled
            {p.expiry && p.expiry < today() ? " · Passport expired" : ""}
          </Note>
          <Button
            label="Edit profile"
            onPress={() =>
              router.push({ pathname: "/profile", params: { id: p.id } })
            }
          />
          <Button
            label="Add household member"
            onPress={() =>
              router.push({ pathname: "/profile", params: { household: p.id } })
            }
          />
          {p.id !== d.active && (
            <Button
              label="Set as default"
              onPress={() => change((d) => ({ ...d, active: p.id }))}
            />
          )}
        </Box>
      ))}
    </Screen>
  );
}
