import { Screen, Button, Note } from "../src/ui";
import { change, lock, useVault } from "../src/vault";
import { routes } from "../src/model";
export default function Settings() {
  const fav = useVault((s) => s.data.favourite);
  const language = useVault((s) => s.data.labelLanguage || "bilingual");
  return (
    <Screen
      title="Settings"
      footer={<Button primary label="Lock travel vault" onPress={lock} />}
    >
      <Note>Traveller field labels</Note>
      {(["bilingual", "english", "chinese"] as const).map((value, i) => (
        <Button
          key={value}
          label={["English / 中文", "English", "中文"][i]}
          primary={language === value}
          onPress={() => change((d) => ({ ...d, labelLanguage: value }))}
        />
      ))}
      <Note>Favourite route</Note>
      {Object.keys(routes).map((r) => (
        <Button
          key={r}
          primary={fav === r}
          label={r}
          onPress={() => change((d) => ({ ...d, favourite: r }))}
        />
      ))}
      <Note>
        Profiles and confirmations are encrypted on this device. The vault locks
        when the app enters the background. Scans are processed locally.
      </Note>
    </Screen>
  );
}
