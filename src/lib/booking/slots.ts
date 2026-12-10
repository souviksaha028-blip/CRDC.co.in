import { fromZonedTime, formatInTimeZone } from "date-fns-tz";

export type WeeklyRule = { weekday: number; start_time: string; end_time: string; modes?: string[] };
export type Override = { date: string; closed: boolean; start_time?: string | null; end_time?: string | null };
export type BookingSettings = {
  timezone: string;
  min_notice_hours: number;
  horizon_days: number;
  buffer_min: number;
  max_per_day: number;
  slot_step_min: number;
};
export type Busy = { starts_at: string; ends_at: string; buffer_min?: number };
export type Slot = { start: string; end: string };
export type DaySlots = { date: string; slots: Slot[] };

const MIN = 60_000;
const hm = (t: string) => t.slice(0, 5);

/** All the calendar dates (in the studio's timezone) from `from` for `days` days. */
export function studioDates(now: Date, tz: string, days: number): string[] {
  const out: string[] = [];
  const first = formatInTimeZone(now, tz, "yyyy-MM-dd");
  const [y, m, d] = first.split("-").map(Number);
  for (let i = 0; i < days; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + i));
    out.push(dt.toISOString().slice(0, 10));
  }
  return out;
}

/** Weekday (0 = Sunday) of a yyyy-MM-dd date string, independent of timezone. */
export const weekdayOf = (date: string) => new Date(date + "T00:00:00Z").getUTCDay();

/** Opening windows for one date, after holidays and special hours are applied. */
export function windowsFor(date: string, rules: WeeklyRule[], overrides: Override[], mode?: string) {
  const ov = overrides.find((o) => o.date === date);
  if (ov?.closed) return [];
  if (ov && ov.start_time && ov.end_time) return [{ start: hm(ov.start_time), end: hm(ov.end_time) }];
  return rules
    .filter((r) => r.weekday === weekdayOf(date) && (!mode || !r.modes || r.modes.includes(mode)))
    .map((r) => ({ start: hm(r.start_time), end: hm(r.end_time) }))
    .sort((a, b) => a.start.localeCompare(b.start));
}

/**
 * Compute bookable slots. Every slot:
 *  - fits fully inside an opening window,
 *  - starts at least `min_notice_hours` from now,
 *  - with its buffer, does not overlap any existing booking (and that booking's buffer),
 *  - is on a day that has not reached `max_per_day` bookings.
 * The database enforces the same overlap rule again on insert, so a race can never double-book.
 */
export function computeSlots(input: {
  now: Date;
  settings: BookingSettings;
  rules: WeeklyRule[];
  overrides: Override[];
  busy: Busy[];
  durationMin: number;
  mode?: string;
  fromDate?: string;
  days?: number;
}): DaySlots[] {
  const { now, settings: s, rules, overrides, busy, durationMin, mode } = input;
  const earliest = now.getTime() + s.min_notice_hours * 60 * MIN;
  const dates = studioDates(now, s.timezone, input.days ?? s.horizon_days).filter((d) => !input.fromDate || d >= input.fromDate);
  const blocks = busy.map((b) => ({
    a: new Date(b.starts_at).getTime(),
    z: new Date(b.ends_at).getTime() + (b.buffer_min ?? s.buffer_min) * MIN,
    day: formatInTimeZone(new Date(b.starts_at), s.timezone, "yyyy-MM-dd"),
  }));

  return dates.map((date) => {
    const dayCount = blocks.filter((b) => b.day === date).length;
    if (dayCount >= s.max_per_day) return { date, slots: [] };
    const slots: Slot[] = [];
    for (const w of windowsFor(date, rules, overrides, mode)) {
      const wa = fromZonedTime(`${date}T${w.start}:00`, s.timezone).getTime();
      const wz = fromZonedTime(`${date}T${w.end}:00`, s.timezone).getTime();
      for (let t = wa; t + durationMin * MIN <= wz; t += s.slot_step_min * MIN) {
        const end = t + durationMin * MIN;
        if (t < earliest) continue;
        const blockEnd = end + s.buffer_min * MIN;
        const clash = blocks.some((b) => t < b.z && blockEnd > b.a);
        if (!clash) slots.push({ start: new Date(t).toISOString(), end: new Date(end).toISOString() });
      }
    }
    return { date, slots };
  });
}

/** Server-side check used before creating a hold: is this exact start still offered? */
export function isSlotAvailable(days: DaySlots[], startIso: string) {
  const t = new Date(startIso).getTime();
  return days.some((d) => d.slots.some((s) => new Date(s.start).getTime() === t));
}
