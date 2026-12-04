import * as SQL from "expo-sqlite";
import * as Secure from "expo-secure-store";
import * as Crypto from "expo-crypto";
import * as Auth from "expo-local-authentication";
import { create } from "zustand";
import { Data, empty } from "./model";
let db: SQL.SQLiteDatabase | null = null;
let epoch = 0;
const collections = ["profiles", "trips", "receipts"] as const;
export const useVault = create<{ data: Data; open: boolean }>(() => ({
  data: empty,
  open: false,
}));
export async function unlock() {
  const ticket = epoch;
  if (
    !(await Auth.authenticateAsync({ promptMessage: "Unlock BorderPass" }))
      .success
  )
    throw Error("Device authentication required.");
  let key = await Secure.getItemAsync("vault-key");
  if (!key) {
    key = Array.from(await Crypto.getRandomBytesAsync(32), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    await Secure.setItemAsync("vault-key", key, {
      keychainAccessible: Secure.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }
  if (!/^[a-f0-9]{64}$/.test(key)) throw Error("Invalid vault key.");
  const next = await SQL.openDatabaseAsync("borderpass.db");
  try {
    await next.execAsync(`PRAGMA key="x'${key}'"`);
    if (!(await next.getFirstAsync("PRAGMA cipher_version")))
      throw Error("Install the BorderPass development build with SQLCipher.");
    await next.execAsync(
      "PRAGMA secure_delete=ON; CREATE TABLE IF NOT EXISTS records(collection TEXT NOT NULL, id TEXT NOT NULL, position INTEGER NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(collection,id)); CREATE TABLE IF NOT EXISTS preferences(id INTEGER PRIMARY KEY, payload TEXT NOT NULL)",
    );
    const prefs = await next.getFirstAsync<{ payload: string }>(
      "SELECT payload FROM preferences WHERE id=1",
    );
    const data: Data = {
      ...empty,
      ...(prefs ? JSON.parse(prefs.payload) : {}),
      profiles: [],
      trips: [],
      receipts: [],
    };
    for (const table of collections) {
      const rows = await next.getAllAsync<{ payload: string }>(
        "SELECT payload FROM records WHERE collection=? ORDER BY position",
        table,
      );
      for (const row of rows) data[table].push(JSON.parse(row.payload));
    }
    if (ticket !== epoch) throw Error("Unlock again.");
    db = next;
    useVault.setState({ data, open: true });
  } catch (e) {
    await next.closeAsync();
    throw e;
  }
}
export function lock() {
  epoch++;
  const old = db;
  db = null;
  useVault.setState({ open: false, data: empty });
  old?.closeSync();
}
export function change(fn: (d: Data) => Data) {
  if (!db) throw Error("Unlock your vault.");
  const connection = db;
  const previous = useVault.getState().data;
  const data = fn(previous);
  connection.withTransactionSync(() => {
    for (const table of collections) {
      if (data[table] === previous[table]) continue;
      connection.runSync("DELETE FROM records WHERE collection=?", table);
      data[table].forEach((row, position) =>
        connection.runSync(
          "INSERT INTO records VALUES(?,?,?,?)",
          table,
          row.id,
          position,
          JSON.stringify(row),
        ),
      );
    }
    const { active, favourite, labelLanguage } = data;
    connection.runSync(
      "INSERT OR REPLACE INTO preferences VALUES(1,?)",
      JSON.stringify({ active, favourite, labelLanguage }),
    );
  });
  useVault.setState({ data });
}
