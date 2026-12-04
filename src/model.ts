import { z } from "zod";
export const fields = {
  name: "Display name / 称呼",
  given: "Given names / 名",
  surname: "Surname / 姓",
  sex: "Sex / 性别",
  birth: "Date of birth",
  nationality: "Nationality / 国籍",
  passport: "Passport number / 护照号码",
  type: "Passport type",
  issuer: "Issuing country",
  issue: "Issue date",
  expiry: "Passport expiry",
  permitType: "Visa or permit type",
  permit: "Visa or permit number",
  validFrom: "Permit valid from",
  validTo: "Permit valid until",
  province: "Province",
  city: "City",
  district: "District",
  address: "Residential address / 住址",
  chinese: "Chinese address / 中文地址",
  accommodation: "Accommodation name",
  contact: "Local contact",
  phone: "Mobile",
  email: "Email",
  group: "Household or group",
} as const;
export type Key = keyof typeof fields;
export const keys = Object.keys(fields) as Key[];
export type Profile = Record<Key, string> & { id: string };
export const blank = Object.fromEntries(keys.map((k) => [k, ""])) as Record<
  Key,
  string
>;
export const dateOK = (s: string) =>
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  !isNaN(Date.parse(s)) &&
  new Date(s).toISOString().startsWith(s);
export const schema = z.object({
  name: z.string().trim().min(1),
  email: z.union([z.email(), z.literal("")]),
  ...Object.fromEntries(
    ["birth", "issue", "expiry", "validFrom", "validTo"].map((k) => [
      k,
      z.string().refine((s) => !s || dateOK(s), "Use YYYY-MM-DD"),
    ]),
  ),
});
export const routes: Record<string, string[]> = {
  "Macau → Zhuhai": ["Gongbei", "Qingmao", "Hengqin", "HZMB Zhuhai"],
  "Hong Kong → Zhuhai": ["HZMB Zhuhai", "Ferry terminal"],
  "Hong Kong → Shenzhen": ["Luohu", "Futian", "Shenzhen Bay"],
  "Another destination": [],
};
export const today = (now = Date.now()) =>
  new Date(now + 8 * 3600000).toISOString().slice(0, 10);
export interface Trip {
  id: string;
  route: string;
  port: string;
  date: string;
  transport: string;
  service: string;
  purpose: string;
  address: string;
  people: string[];
}
export interface Receipt {
  id: string;
  name: string;
  data: string;
  mime: string;
  person: string;
}
export interface Data {
  labelLanguage?: "bilingual" | "english" | "chinese";
  profiles: Profile[];
  trips: Trip[];
  receipts: Receipt[];
  active: string;
  favourite: string;
}
export const empty: Data = {
  profiles: [],
  trips: [],
  receipts: [],
  active: "",
  favourite: "",
};
export const guidance = {
  source: "https://en.nia.gov.cn/",
  verified: null,
  categories: [
    "Visa",
    "Residence permit",
    "Permanent residence",
    "Transit",
    "Other",
  ],
};
export const copyFields: Key[] = [
  "surname",
  "given",
  "nationality",
  "passport",
  "birth",
  "expiry",
  "address",
  "chinese",
  "phone",
];
