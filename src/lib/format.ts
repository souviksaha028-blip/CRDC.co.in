export const inr = (n?: number | null) =>
  n == null ? "" : "₹" + Math.round(n).toLocaleString("en-IN");
export const longDate = (d: string | Date, tz = "Asia/Kolkata") =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: tz });
export const dateTime = (d: string | Date, tz?: string) =>
  new Date(d).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: tz, timeZoneName: "short" });
