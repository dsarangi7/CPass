import { useState } from "react";
import { randomUUID } from "expo-crypto";
import { change, useVault } from "../../src/vault";
import { Screen, Input, Note, Button, Box } from "../../src/ui";
export default function Wallet() {
  const d = useVault((s) => s.data),
    [value, set] = useState(""),
    [visible, show] = useState("");
  return (
    <Screen title="Wallet">
      <Note>
        Save the confirmation reference issued by the official service for your
        default traveller.
      </Note>
      <Input label="Official confirmation reference" value={value} set={set} />
      <Button
        primary
        label="Save confirmation"
        onPress={() => {
          if (!value.trim() || !d.active)
            throw Error("Select a default traveller and enter a reference.");
          change((d) => ({
            ...d,
            receipts: [
              {
                id: randomUUID(),
                person: d.active,
                name: d.profiles.find((p) => p.id === d.active)!.name,
                data: value.trim(),
                mime: "text/plain",
              },
              ...d.receipts,
            ],
          }));
          set("");
        }}
      />
      {d.receipts.map((r) => (
        <Box key={r.id}>
          <Note>{r.name}</Note>
          <Button
            label={visible === r.id ? "Hide reference" : "Show confirmation"}
            onPress={() => show(visible === r.id ? "" : r.id)}
          />
          {visible === r.id && <Note>{r.data}</Note>}
          <Button
            label="Remove confirmation"
            onPress={() =>
              change((d) => ({
                ...d,
                receipts: d.receipts.filter((x) => x.id !== r.id),
              }))
            }
          />
        </Box>
      ))}
    </Screen>
  );
}
