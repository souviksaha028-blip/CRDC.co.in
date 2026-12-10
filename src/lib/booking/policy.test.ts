import { describe, expect, it } from "vitest";
import { changeRights } from "./policy";

const now = new Date("2026-12-10T10:00:00Z");
const at = (h: number) => new Date(now.getTime() + h * 3_600_000).toISOString();

describe("changeRights", () => {
  it("allows reschedule and refund-cancel before the cutoff", () => {
    expect(changeRights({ status: "confirmed", starts_at: at(72) }, 48, now)).toMatchObject({ canReschedule: true, canCancel: true });
  });
  it("allows exactly one reschedule inside the cutoff, no refund cancel", () => {
    expect(changeRights({ status: "confirmed", starts_at: at(10), reschedule_count: 0 }, 48, now)).toMatchObject({ canReschedule: true, canCancel: false });
    expect(changeRights({ status: "confirmed", starts_at: at(10), reschedule_count: 1 }, 48, now)).toMatchObject({ canReschedule: false, canCancel: false });
  });
  it("refuses past or unconfirmed bookings", () => {
    expect(changeRights({ status: "confirmed", starts_at: at(-1) }, 48, now).canReschedule).toBe(false);
    expect(changeRights({ status: "held", starts_at: at(100) }, 48, now).canCancel).toBe(false);
  });
});
