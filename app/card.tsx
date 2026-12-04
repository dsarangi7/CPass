import { fieldLabel } from "../src/labels";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import * as Clipboard from "expo-clipboard";
import { useVault } from "../src/vault";
import { copyFields, fields } from "../src/model";
import { Screen, Box, Button, Note } from "../src/ui";
export default function Card() {
  const { id } = useLocalSearchParams(),
    d = useVault((s) => s.data),
    trip = d.trips.find((t) => t.id === id),
    [compact, setCompact] = useState(false),
    [copied, set] = useState("");
  return (
    <Screen title="Prepared details">
      {trip && (
        <>
          <Note>
            {trip.route} · {trip.date}
          </Note>
          <Button
            label={compact ? "Show full details" : "Compact copy view"}
            onPress={() => setCompact(!compact)}
          />
          <Note>
            Copy individual values into the official form. The system clipboard
            can be read outside BorderPass.
          </Note>
          {d.profiles
            .filter((p) => trip.people.includes(p.id))
            .map((p) => (
              <Box key={p.id}>
                <Note>{p.name}</Note>
                {copyFields
                  .filter((k) => p[k])
                  .map((k) => (
                    <Button
                      key={k}
                      label={
                        (copied === p.id + k ? "Copied · " : "Copy ") +
                        fieldLabel(k, d.labelLanguage) +
                        (compact
                          ? ""
                          : " · " +
                            (k === "passport"
                              ? "•••• " + p[k].slice(-3)
                              : p[k]))
                      }
                      onPress={async () => {
                        await Clipboard.setStringAsync(p[k]);
                        set(p.id + k);
                      }}
                    />
                  ))}
              </Box>
            ))}
          {(
            [
              "port",
              "date",
              "service",
              "purpose",
              "transport",
              "address",
            ] as const
          )
            .filter((k) => trip[k])
            .map((k) => (
              <Button
                key={k}
                label={"Copy " + k + " · " + trip[k]}
                onPress={async () => {
                  await Clipboard.setStringAsync(trip[k]);
                  set(k);
                }}
              />
            ))}
          {copied && <Note>Copied to clipboard</Note>}
        </>
      )}
    </Screen>
  );
}
