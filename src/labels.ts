import { Data, fields, Key } from "./model";
const chinese: Record<Key, string> = {
  name: "称呼",
  given: "名",
  surname: "姓",
  sex: "性别",
  birth: "出生日期",
  nationality: "国籍",
  passport: "护照号码",
  type: "护照类型",
  issuer: "签发国",
  issue: "签发日期",
  expiry: "护照有效期",
  permitType: "签证或居留许可类型",
  permit: "签证或居留许可号码",
  validFrom: "有效期始",
  validTo: "有效期至",
  province: "省",
  city: "市",
  district: "区",
  address: "居住地址",
  chinese: "中文地址",
  accommodation: "住宿名称",
  contact: "本地联系人",
  phone: "手机号码",
  email: "电子邮箱",
  group: "家庭或同行组",
};
export function fieldLabel(key: Key, language: Data["labelLanguage"]) {
  const english = fields[key].split(" / ")[0];
  if (language === "english") return english;
  if (language === "chinese") return chinese[key];
  return english + " / " + chinese[key];
}
