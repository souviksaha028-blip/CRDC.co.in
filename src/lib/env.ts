// Central place to read configuration. Server-only secrets are never imported into client code.
export const env = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnon: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "",
};
export const hasDb = () => Boolean(env.supabaseUrl && env.supabaseAnon);
export const hasPayments = () => Boolean(env.razorpayKeyId && process.env.RAZORPAY_KEY_SECRET);
export const hasEmail = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
