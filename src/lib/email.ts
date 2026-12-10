import "server-only";
import { Resend } from "resend";
import { hasEmail } from "./env";

type Mail = { to: string; subject: string; html: string; replyTo?: string };

/** Where "Reply" goes. The sending address (EMAIL_FROM) usually has no inbox, so replies go to a real one. */
const replyTo = () => process.env.EMAIL_REPLY_TO || process.env.STUDIO_NOTIFY_EMAIL || undefined;

/** Sends email when Resend is configured; otherwise logs and reports that nothing was sent. */
export async function sendMail(m: Mail): Promise<{ sent: boolean; error?: string }> {
  if (!hasEmail()) {
    console.warn("[email] RESEND_API_KEY / EMAIL_FROM not set; email not sent:", m.subject, "->", m.to);
    return { sent: false, error: "email-not-configured" };
  }
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const r = await resend.emails.send({ from: process.env.EMAIL_FROM!, to: m.to, subject: m.subject, html: m.html, replyTo: m.replyTo || replyTo() });
    if (r.error) return { sent: false, error: r.error.message };
    return { sent: true };
  } catch (e) {
    return { sent: false, error: (e as Error).message };
  }
}

export const notifyStudio = (subject: string, html: string) =>
  process.env.STUDIO_NOTIFY_EMAIL ? sendMail({ to: process.env.STUDIO_NOTIFY_EMAIL, subject, html }) : Promise.resolve({ sent: false });

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** A restrained, printable email layout in the CRDC palette. */
export function letter(title: string, rows: [string, unknown][], note?: string, action?: { label: string; url: string }) {
  return `<div style="background:#f3eee3;padding:32px 16px;font-family:Georgia,serif;color:#17171a">
  <div style="max-width:560px;margin:0 auto;background:#fbfaf7;border-top:4px solid #1d2b6b;padding:32px">
    <div style="font-size:22px;letter-spacing:.2em;color:#1d2b6b">CRDC</div>
    <h1 style="font-weight:normal;font-size:26px;margin:20px 0">${esc(title)}</h1>
    <table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">
      ${rows.map(([k, v]) => `<tr><td style="padding:8px 0;color:#6a6458;border-bottom:1px solid #e8dcc4;width:40%">${esc(k)}</td><td style="padding:8px 0;border-bottom:1px solid #e8dcc4">${esc(v)}</td></tr>`).join("")}
    </table>
    ${note ? `<p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;margin-top:20px">${esc(note)}</p>` : ""}
    ${action && /^https:\/\//.test(action.url) ? `<p style="margin-top:24px"><a href="${esc(action.url)}" style="display:inline-block;background:#0f1530;color:#f3eee3;padding:12px 20px;font-family:Arial,sans-serif;font-size:14px;text-decoration:none">${esc(action.label)}</a></p>` : ""}
  </div></div>`;
}
