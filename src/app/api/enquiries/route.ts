import { z } from "zod";
import { makeRef } from "@/lib/ids";
import { letter, notifyStudio, sendMail } from "@/lib/email";
import { attachmentsSchema, customerSchema, fail, json, rateLimited, requireDb, upsertCustomer } from "@/lib/server/common";
import { supabaseAdmin } from "@/lib/supabase/server";

const schema = z.object({
  kind: z.enum(["commission", "material", "collaboration", "contact", "research_submission", "artwork"]),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10, "Please write a few lines about your request.").max(6000),
  details: z.record(z.string(), z.union([z.string().max(1000), z.number(), z.array(z.string().max(200)).max(20)])).default({}),
  attachments: attachmentsSchema,
  customer: customerSchema,
  website: z.string().max(0).optional(), // honeypot: real visitors leave it empty
});

const labels: Record<string, string> = { commission: "Commission enquiry", material: "Custom material request", collaboration: "Collaboration proposal", contact: "Message", research_submission: "Research submission", artwork: "Artwork enquiry" };

export async function POST(req: Request) {
  if (rateLimited(req, 6)) return fail("Too many attempts. Please wait a minute.", 429);
  const blocked = requireDb(); if (blocked) return blocked;
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Please check the form.", 422);
  const e = parsed.data;
  const customerId = await upsertCustomer(e.customer);
  const ref = makeRef("E");
  const { error } = await supabaseAdmin().from("enquiries").insert({ ref, kind: e.kind, customer_id: customerId, subject: e.subject || null, details: e.details, message: e.message, attachments: e.attachments });
  if (error) { console.error(error); return fail("Could not send. Please try again.", 500); }
  const rows: [string, unknown][] = [["Reference", ref], ...Object.entries(e.details).map(([k, v]) => [k.replace(/_/g, " "), Array.isArray(v) ? v.join(", ") : v] as [string, unknown])];
  await sendMail({ to: e.customer.email, subject: `${labels[e.kind]} received · ${ref}`, html: letter(`Thank you, ${e.customer.name.split(" ")[0]}`, rows, "We read every request personally and will reply within five working days. Complex projects receive an individual quotation before any payment.") });
  await notifyStudio(`${labels[e.kind]} ${ref}`, letter(labels[e.kind], [["From", `${e.customer.name} <${e.customer.email}>`], ...rows, ["Message", e.message]]));
  return json({ ok: true, ref });
}
