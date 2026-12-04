import { useState } from "react";
import { Linking } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { randomUUID } from "expo-crypto";
import { dateOK, guidance, routes, today, Trip } from "../src/model";
import { Screen, Input, Box, Note, Button } from "../src/ui";
import { change, useVault } from "../src/vault";
export default function Prepare() {
  const d = useVault((s) => s.data),
    params = useLocalSearchParams<{ route?: string; repeat?: string }>(),
    last = d.trips.find((t) => t.id === params.repeat),
    route =
      params.route || last?.route || d.favourite || Object.keys(routes)[0],
    prev = last || d.trips.find((t) => t.route === route);
  const [trip, set] = useState<Trip>({
    id: randomUUID(),
    people: last?.people || [d.active].filter(Boolean),
    route,
    date: today(),
    port: prev?.port || "",
    purpose: last?.purpose || "",
    transport: last?.transport || "",
    service: "",
    address:
      last?.address || d.profiles.find((p) => p.id === d.active)?.address || "",
  });
  const [category, select] = useState("");
  const edit = <K extends keyof Trip>(k: K, v: Trip[K]) =>
    set((t) => ({ ...t, [k]: v }));
  return (
    <Screen
      title="Prepare arrival card"
      footer={
        <Button
          primary
          label="Confirm journey details"
          onPress={() => {
            if (
              !trip.people.length ||
              !dateOK(trip.date) ||
              !trip.port.trim() ||
              !trip.route.trim()
            )
              throw Error(
                "Select travellers and confirm a route, entry port and valid date.",
              );
            change((d) => ({ ...d, trips: [trip, ...d.trips] }));
            router.replace({ pathname: "/card", params: { id: trip.id } });
          }}
        />
      }
    >
      <Box>
        <Note>Mainland arrival guidance</Note>
        <Input
          label={"Traveller status (" + guidance.categories.join(", ") + ")"}
          value={category}
          set={select}
        />
        <Note>
          {category ? category + " · " : ""}Eligibility undetermined. Current
          exemption conditions and official field mappings await verification.
          Check your circumstances with the NIA.
        </Note>
        <Button
          label="Open official NIA guidance"
          onPress={() => Linking.openURL(guidance.source)}
        />
      </Box>
      <Note>Travellers</Note>
      {d.profiles.map((p) => (
        <Button
          key={p.id}
          primary={trip.people.includes(p.id)}
          label={p.name}
          onPress={() =>
            edit(
              "people",
              trip.people.includes(p.id)
                ? trip.people.filter((i) => i !== p.id)
                : [...trip.people, p.id],
            )
          }
        />
      ))}
      {[...new Set(d.profiles.map((p) => p.group).filter(Boolean))].map((g) => (
        <Button
          key={g}
          label={"Select group · " + g}
          onPress={() =>
            edit(
              "people",
              d.profiles.filter((p) => p.group === g).map((p) => p.id),
            )
          }
        />
      ))}
      <Input
        label="Origin → mainland destination"
        value={trip.route}
        set={(v) => set((t) => ({ ...t, route: v, port: "" }))}
      />
      {(routes[trip.route] || []).map((port) => (
        <Button key={port} label={port} onPress={() => edit("port", port)} />
      ))}
      {(
        ["port", "date", "transport", "service", "purpose", "address"] as const
      ).map((k, i) => (
        <Input
          key={k}
          label={
            [
              "Entry port (your itinerary)",
              "Arrival date in China",
              "Transport method",
              "Service number, if applicable",
              "Purpose of visit",
              "Accommodation or address",
            ][i]
          }
          value={trip[k]}
          set={(v) => edit(k, v)}
        />
      ))}
    </Screen>
  );
}
