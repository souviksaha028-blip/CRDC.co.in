import { describe, expect, it } from "vitest";
import { computeSlots, isSlotAvailable, windowsFor } from "../src/lib/booking/slots";

const settings = { timezone: "Asia/Kolkata", min_notice_hours: 24, horizon_days: 14, buffer_min: 15, max_per_day: 3, slot_step_min: 30 };
const rules = [
  { weekday: 1, start_time: "10:00", end_time: "13:00" }, // Monday morning
  { weekday: 1, start_time: "15:00", end_time: "18:00" },
  { weekday: 3, start_time: "11:00", end_time: "17:00" },
];
// Wednesday 2026-12-09 09:00 IST
const now = new Date("2026-12-09T03:30:00Z");

describe("availability", () => {
  it("offers nothing within minimum notice", () => {
    const d = computeSlots({ now, settings, rules, overrides: [], busy: [], durationMin: 60 });
    expect(d.find((x) => x.date === "2026-12-09")!.slots).toHaveLength(0);
  });

  it("builds slots in studio time and returns UTC", () => {
    const d = computeSlots({ now, settings, rules, overrides: [], busy: [], durationMin: 60 });
    const mon = d.find((x) => x.date === "2026-12-14")!;
    expect(mon.slots[0].start).toBe("2026-12-14T04:30:00.000Z"); // 10:00 IST
    // last morning slot ends exactly at 13:00
    expect(mon.slots.some((s) => s.end === "2026-12-14T07:30:00.000Z")).toBe(true);
    expect(mon.slots.some((s) => s.start === "2026-12-14T07:00:00.000Z")).toBe(false); // 12:30 + 60 > 13:00
  });

  it("respects holidays and special hours", () => {
    const overrides = [{ date: "2026-12-14", closed: true }, { date: "2026-12-15", closed: false, start_time: "14:00", end_time: "16:00" }];
    expect(windowsFor("2026-12-14", rules, overrides)).toEqual([]);
    expect(windowsFor("2026-12-15", rules, overrides)).toEqual([{ start: "14:00", end: "16:00" }]);
  });

  it("blocks overlaps including the buffer", () => {
    const busy = [{ starts_at: "2026-12-14T05:30:00Z", ends_at: "2026-12-14T06:30:00Z" }]; // 11:00-12:00 IST
    const d = computeSlots({ now, settings, rules, overrides: [], busy, durationMin: 60 });
    const starts = d.find((x) => x.date === "2026-12-14")!.slots.map((s) => s.start);
    expect(starts).not.toContain("2026-12-14T04:30:00.000Z"); // 10:00-11:00 + 15 min buffer hits 11:00
    expect(starts).not.toContain("2026-12-14T06:30:00.000Z"); // 12:00 is inside the previous buffer
    expect(starts).toContain("2026-12-14T09:30:00.000Z"); // afternoon free
    expect(isSlotAvailable(d, "2026-12-14T09:30:00.000Z")).toBe(true);
    expect(isSlotAvailable(d, "2026-12-14T05:30:00.000Z")).toBe(false);
  });

  it("closes a day at the maximum", () => {
    const busy = ["04:30", "06:00", "09:30"].map((t) => ({ starts_at: `2026-12-14T${t}:00Z`, ends_at: `2026-12-14T${t}:00Z` }));
    const d = computeSlots({ now, settings, rules, overrides: [], busy, durationMin: 60 });
    expect(d.find((x) => x.date === "2026-12-14")!.slots).toHaveLength(0);
  });
});
