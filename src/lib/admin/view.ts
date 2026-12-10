import { formatInTimeZone } from "date-fns-tz";
import { inr } from "../format";

export const get = (row: Record<string, unknown>, path: string): unknown =>
  path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), row);

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Plain-text rendering of a value for tables and read-only fields. */
export function show(v: unknown, name = ""): string {
  if (v == null || v === "") return "—";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (name === "weekday" && typeof v === "number") return WEEKDAYS[v];
  if (typeof v === "number") return /inr/.test(name) ? inr(v) : String(v);
  if (typeof v === "string") {
    if (ISO.test(v)) return formatInTimeZone(v, "Asia/Kolkata", "d MMM yyyy, HH:mm") + " IST";
    if (/^\d{2}:\d{2}:\d{2}$/.test(v)) return v.slice(0, 5);
    return v.replace(/_/g, " ").length < 40 && /^[a-z_]+$/.test(v) ? v.replace(/_/g, " ") : v;
  }
  if (Array.isArray(v)) return v.map((x) => (typeof x === "object" ? Object.values(x as object).filter((y) => typeof y !== "object").join(" · ") : String(x))).join("\n") || "—";
  if (typeof v === "object") return Object.entries(v as object).filter(([, x]) => x != null && x !== "").map(([k, x]) => `${k.replace(/_/g, " ")}: ${Array.isArray(x) ? x.join(", ") : typeof x === "object" ? JSON.stringify(x) : x}`).join("\n");
  return String(v);
}

/** Value for <input type="datetime-local"> in studio time. */
export const localInput = (v: unknown) => (typeof v === "string" && v ? formatInTimeZone(v, "Asia/Kolkata", "yyyy-MM-dd'T'HH:mm") : "");
