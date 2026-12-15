import { getLang } from "../i18n";

// "value" is what we save in the database (Address.Governorate) — it stays the same in
// both languages, so an address saved in Arabic still matches when the site is in English.
// Only the label on screen changes.
export const GOVERNORATES = [
  { value: "القاهرة", en: "Cairo" },
  { value: "الجيزة", en: "Giza" },
  { value: "الإسكندرية", en: "Alexandria" },
  { value: "القليوبية", en: "Qalyubia" },
  { value: "الشرقية", en: "Sharqia" },
  { value: "الدقهلية", en: "Dakahlia" },
  { value: "الغربية", en: "Gharbia" },
  { value: "المنوفية", en: "Monufia" },
  { value: "البحيرة", en: "Beheira" },
  { value: "كفر الشيخ", en: "Kafr El Sheikh" },
  { value: "دمياط", en: "Damietta" },
  { value: "بورسعيد", en: "Port Said" },
  { value: "الإسماعيلية", en: "Ismailia" },
  { value: "السويس", en: "Suez" },
  { value: "الفيوم", en: "Faiyum" },
  { value: "بني سويف", en: "Beni Suef" },
  { value: "المنيا", en: "Minya" },
  { value: "أسيوط", en: "Asyut" },
  { value: "سوهاج", en: "Sohag" },
  { value: "قنا", en: "Qena" },
  { value: "الأقصر", en: "Luxor" },
  { value: "أسوان", en: "Aswan" },
  { value: "البحر الأحمر", en: "Red Sea" },
  { value: "الوادي الجديد", en: "New Valley" },
  { value: "مطروح", en: "Matrouh" },
  { value: "شمال سيناء", en: "North Sinai" },
  { value: "جنوب سيناء", en: "South Sinai" },
];

export function governorateLabel(value) {
  if (getLang() === "ar") return value;
  return GOVERNORATES.find((g) => g.value === value)?.en ?? value;
}
