import { NextRequest } from "next/server";
import { getService } from "@/lib/data";
import { availableDays } from "@/lib/server/availability";
import { fail, json } from "@/lib/server/common";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("service") || "";
  const mode = req.nextUrl.searchParams.get("mode") || undefined;
  const found = await getService(slug);
  if (!found) return fail("Unknown service", 404);
  const { settings, days } = await availableDays(found.service.duration_min, mode);
  return json({ timezone: settings.timezone, duration: found.service.duration_min, days: days.filter((d) => d.slots.length) });
}
