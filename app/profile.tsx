import { fieldLabel } from "../src/labels";
import { useState } from "react";
import { Alert } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { router, useLocalSearchParams } from "expo-router";
import { randomUUID } from "expo-crypto";
import { blank, fields, keys, schema } from "../src/model";
import { change, useVault } from "../src/vault";
import { Screen, Button, Input, Note } from "../src/ui";
import { Scanner } from "../src/scanner";
export default function Profile() {
  const { id, household } = useLocalSearchParams<{
      id?: string;
      household?: string;
    }>(),
    d = useVault((s) => s.data),
    existing = d.profiles.find((p) => p.id === id),
    other = d.profiles.find((p) => p.id === household);
  const { control, getValues, setValue } = useForm({
    defaultValues: existing || {
      ...blank,
      ...(other
        ? {
            address: other.address,
            chinese: other.chinese,
            province: other.province,
            city: other.city,
            district: other.district,
            group: other.group,
          }
        : {}),
    },
  });
  const [scan, scanning] = useState(false),
    [reveal, show] = useState(false);
  return (
    <Screen
      title={existing ? "Edit traveller" : "New traveller"}
      footer={
        <Button
          primary
          label="Confirm and save profile"
          onPress={() => {
            const v = getValues(),
              result = schema.safeParse(v);
            if (!result.success)
              throw Error(
                result.error.issues
                  .map((i) => i.path.join(".") + " · " + i.message)
                  .join("\n"),
              );
            const p = {
              ...v,
              name: v.name.trim(),
              id: existing?.id || randomUUID(),
            };
            change((d) => ({
              ...d,
              profiles: [...d.profiles.filter((x) => x.id !== p.id), p],
              active: d.active || p.id,
            }));
            router.back();
          }}
        />
      }
    >
      <Button
        label={scan ? "Use manual entry" : "Scan passport"}
        onPress={() => scanning(!scan)}
      />
      {scan && (
        <Scanner
          accept={(v) => {
            for (const k of keys)
              if (k in v) setValue(k, v[k as keyof typeof v]);
            scanning(false);
            Alert.alert(
              "Review scanned details",
              "Check names, dates including centuries, and document number before saving.",
            );
          }}
        />
      )}
      <Note>
        Use YYYY-MM-DD for dates. Only a display name is needed to save.
      </Note>
      <Button
        label={reveal ? "Hide document numbers" : "Reveal document numbers"}
        onPress={() => show(!reveal)}
      />
      {keys.map((k) => (
        <Controller
          key={k}
          control={control}
          name={k}
          render={({ field }) => (
            <Input
              label={fieldLabel(k, d.labelLanguage)}
              value={field.value}
              set={field.onChange}
              secret={!reveal && (k === "passport" || k === "permit")}
            />
          )}
        />
      ))}
      {existing && (
        <Button
          label="Delete traveller and associated records"
          onPress={() =>
            Alert.alert(
              "Delete " + existing.name + "?",
              "This also removes their confirmations and trips containing this traveller.",
              [
                { text: "Cancel" },
                {
                  text: "Delete",
                  style: "destructive",
                  onPress: () => {
                    change((d) => {
                      const profiles = d.profiles.filter((p) => p.id !== id);
                      return {
                        ...d,
                        profiles,
                        active:
                          d.active === id ? profiles[0]?.id || "" : d.active,
                        trips: d.trips.filter((t) => !t.people.includes(id!)),
                        receipts: d.receipts.filter((r) => r.person !== id),
                      };
                    });
                    router.back();
                  },
                },
              ],
            )
          }
        />
      )}
    </Screen>
  );
}
