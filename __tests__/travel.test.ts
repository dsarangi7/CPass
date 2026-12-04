import { test, expect } from "@jest/globals";
import { parseMRZ } from "../src/mrz";
import { today, dateOK, schema, blank } from "../src/model";
const sample =
  "P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<\nL898902C36UTO7408122F1204159ZE184226B<<<<<10";
test("reads checked ICAO example and rejects altered passport", () => {
  expect(parseMRZ(sample, 2026)).toMatchObject({
    passport: "L898902C3",
    surname: "ERIKSSON",
    birth: "1974-08-12",
  });
  expect(() => parseMRZ(sample.replace("L898", "L899"))).toThrow();
});
test("uses China midnight and validates real dates", () => {
  expect(today(Date.parse("2026-12-03T16:00:00Z"))).toBe("2026-12-04");
  expect(dateOK("2025-02-29")).toBe(false);
  expect(schema.safeParse({ ...blank, name: "Ana" }).success).toBe(true);
});
