const digit = (s: string) =>
  [...s].reduce(
    (sum, c, i) => sum + (c === "<" ? 0 : parseInt(c, 36)) * [7, 3, 1][i % 3],
    0,
  ) % 10;
export function parseMRZ(text: string, year = new Date().getFullYear()) {
  const lines = text
    .toUpperCase()
    .split(/\r?\n/)
    .map((s) => s.replace(/\s/g, ""));
  const i = lines.findIndex((s) => /^P[A-Z<][A-Z<]{42}$/.test(s));
  const a = lines[i],
    b = lines[i + 1];
  if (i < 0 || !b || !/^[A-Z0-9<]{44}$/.test(b))
    throw Error("Both 44-character passport lines must be visible.");
  for (const [start, end] of [
    [0, 9],
    [13, 19],
    [21, 27],
    [28, 42],
  ]) {
    if (start === 28 && /^<+$/.test(b.slice(start, end)) && b[end] === "<")
      continue;
    if (String(digit(b.slice(start, end))) !== b[end])
      throw Error("Passport check digit failed. Rescan or enter manually.");
  }
  if (
    String(digit(b.slice(0, 10) + b.slice(13, 20) + b.slice(21, 43))) !== b[43]
  )
    throw Error("Combined passport check digit failed.");
  const clean = (s: string) => s.replace(/</g, " ").trim();
  const date = (s: string, birth: boolean) => {
    let y = 2000 + Number(s.slice(0, 2));
    if (y > year + (birth ? 0 : 30)) y -= 100;
    return y + "-" + s.slice(2, 4) + "-" + s.slice(4);
  };
  const [surname, ...given] = a.slice(5).split("<<");
  return {
    surname: clean(surname),
    given: clean(given.join(" ")),
    passport: clean(b.slice(0, 9)),
    issuer: clean(a.slice(2, 5)),
    nationality: clean(b.slice(10, 13)),
    sex: clean(b[20]),
    birth: date(b.slice(13, 19), true),
    expiry: date(b.slice(21, 27), false),
  };
}
