/**
 * What a client may do with their own booking, from the link in their confirmation email.
 * At or before the cutoff (default 48 hours): reschedule or cancel with a full refund.
 * Inside the cutoff: one reschedule only, no cancellation refund. After the start: nothing.
 */
export type ChangeRights = { canReschedule: boolean; canCancel: boolean; reason: string };

export function changeRights(b: { status: string; starts_at: string; reschedule_count?: number | null }, cutoffHours: number, now = new Date()): ChangeRights {
  if (b.status !== "confirmed") return { canReschedule: false, canCancel: false, reason: "Only confirmed bookings can be changed online." };
  const hours = (new Date(b.starts_at).getTime() - now.getTime()) / 3_600_000;
  if (hours <= 0) return { canReschedule: false, canCancel: false, reason: "This session has already started." };
  if (hours >= cutoffHours) return { canReschedule: true, canCancel: true, reason: `More than ${cutoffHours} hours ahead: you may reschedule, or cancel for a full refund.` };
  if (!b.reschedule_count) return { canReschedule: true, canCancel: false, reason: `Within ${cutoffHours} hours of the session the fee is not refundable, but you may move it to another date once.` };
  return { canReschedule: false, canCancel: false, reason: `Within ${cutoffHours} hours, and this booking has already been moved once. Please write to the studio.` };
}
