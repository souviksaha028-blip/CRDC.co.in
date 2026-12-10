import { randomBytes } from "crypto";
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
/** Human-friendly reference such as CRDC-B-7KQ2XM. */
export function makeRef(prefix: "B" | "O" | "E" | "Q" | "W") {
  const bytes = randomBytes(6);
  let s = "";
  for (const b of bytes) s += ALPHA[b % ALPHA.length];
  return `CRDC-${prefix}-${s}`;
}
export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 80);
