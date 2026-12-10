# CRDC website: setup guide

The site runs in **preview mode** until you connect the services below. In preview mode every page shows the starting content, and every form, booking and payment honestly says it is not connected yet. Nothing pretends to work.

You need four accounts. All have free tiers that are enough to start.

| Service | What it does | Needed for |
|---|---|---|
| Supabase | Database, sign-in, file storage | Admin, bookings, orders, enquiries |
| Razorpay | Payments (UPI, cards, net banking, international cards) | Taking money |
| Resend | Sends email | Confirmations, receipts, quotation links |
| Vercel | Hosting | Putting the site online |

Secret keys go **only** in environment variables (`.env.local` on your computer, the Vercel dashboard in production). Never paste them into code, chat or email. Keys starting `NEXT_PUBLIC_` are safe to be public; every other key is secret.

---

## 1. Run it on your computer

```bash
npm install
cp .env.example .env.local     # then fill in values as you go
npm run dev                    # http://localhost:3000
```

Checks: `npm run typecheck`, `npm test` (booking-slot tests), `npm run build`.

## 2. Supabase (database, sign-in, storage)

1. Create a project at supabase.com. Choose the **Mumbai (ap-south-1)** region.
2. Project Settings → API. Copy into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon public key
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role key (**secret**: server only)
3. SQL Editor → New query → paste all of `supabase/migrations/0001_init.sql` → Run. This creates every table, the security rules, the double-booking guard and the two storage buckets (`media` public, `enquiry-uploads` private).
3b. Then paste all of `supabase/migrations/0002_fresh_build.sql` → Run. It adds the booking manage links, questions (FAQ), membership interest and the change-cutoff setting. It only adds; safe to run again. **If your site is already live, this is the only database step for the new version: run it, then step 4.**
4. Load the starting content: SQL Editor → New query → paste all of `supabase/seed.sql` → Run. (Or `npm run seed` from a computer.) Both are safe to run again; they never overwrite what you have edited.
5. Authentication → URL Configuration: set **Site URL** to your domain and add these Redirect URLs: `https://crdc.co.in/admin/auth/callback`, `https://crdc.co.in/auth/callback`, and the same two with `http://localhost:3000` for testing.
   Authentication → Providers → Email: keep **Confirm email** on, so visitors prove they own the address before their bookings and orders appear in their account.
6. Make yourself the owner:
   - Authentication → Users → Add user → your email and a strong password.
   - SQL Editor: `update profiles set role = 'owner' where id = (select id from auth.users where email = 'YOUR EMAIL');`
7. Sign in at `/admin/login`. From now on, invite staff from **Admin → Staff and roles**.

## 3. Razorpay (payments)

1. Create an account at razorpay.com and complete KYC (needed for live payments; test mode works immediately).
2. Settings → API Keys → Generate. Put in `.env.local`:
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID` (starts `rzp_test_` or `rzp_live_`)
   - `RAZORPAY_KEY_SECRET` (**secret**)
3. Settings → Webhooks → Add:
   - URL: `https://crdc.co.in/api/webhooks/razorpay`
   - Secret: make up a long random string; put the same in `RAZORPAY_WEBHOOK_SECRET`
   - Events: `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`
4. For international cards, ask Razorpay to enable international payments on your account.
5. Test with Razorpay's test cards and UPI ID `success@razorpay` before switching to live keys.

How it is kept honest: the browser never decides a payment succeeded. The server checks Razorpay's signature (and the webhook confirms again) before a booking is confirmed or an order marked paid. Card details go straight to Razorpay; CRDC never sees or stores them. Refunds are issued from the Razorpay dashboard; the payment record updates through the webhook.

## 4. Resend (email)

1. Create an account at resend.com → Domains → add your domain and add the DNS records it shows.
2. API Keys → create one. Put in `.env.local`:
   - `RESEND_API_KEY` (**secret**)
   - `EMAIL_FROM` e.g. `CRDC <studio@crdc.co.in>`
   - `STUDIO_NOTIFY_EMAIL` where you want to hear about new bookings, orders and enquiries
   - `EMAIL_REPLY_TO` (optional) where customers' replies go; defaults to `STUDIO_NOTIFY_EMAIL`, because the sending address has no inbox

Without these, nothing is emailed, and the admin says so whenever it would have sent something.

## 5. Put it online (Vercel)

1. Push this folder to a private GitHub repository.
2. vercel.com → New Project → import it.
3. Add every variable from `.env.local` in Project → Settings → Environment Variables, and set `NEXT_PUBLIC_SITE_URL` to `https://crdc.co.in`.
4. Add `crdc.co.in` and `www.crdc.co.in` under Project → Domains. Vercel shows the DNS records to add.
   In GoDaddy: My Products → crdc.co.in → DNS → Manage DNS, then:
   - Edit the **A** record for `@` to point to the IP Vercel shows (usually `76.76.21.21`). Delete any other A record for `@` (GoDaddy's "Parked" one).
   - Edit the **CNAME** record for `www` to point to the value Vercel shows (usually `cname.vercel-dns.com`).
   - Leave the MX records alone if you use email on this domain.
   DNS changes usually take minutes, sometimes a few hours. Vercel adds HTTPS automatically.
5. Update the Supabase redirect URL and the Razorpay webhook URL to the live domain.

Optional: `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` turns on Plausible, privacy-friendly analytics without cookie banners.

## 6. Backups

- **Database**: Supabase backs up daily on paid plans (Pro adds point-in-time recovery). On the free plan, take your own: Database → Backups, or run monthly
  `pg_dump "$DATABASE_URL" -Fc -f crdc-$(date +%F).dump` (connection string under Project Settings → Database) and keep copies off-site.
- **Images and files**: download the `media` and `enquiry-uploads` buckets periodically (Supabase CLI: `supabase storage cp -r ss:///media ./backup/media`).
- **Code**: GitHub keeps every version.
- **Payments**: Razorpay is the record of money received; export settlement reports monthly for your accountant.

## 7. Before launch checklist

- [ ] Real consultancy prices set (the starting prices are placeholders)
- [ ] Artwork prices and price display chosen (all start as "Price on request")
- [ ] Weekly hours and holidays checked in Admin
- [ ] Privacy, Terms and Refund policies reviewed by a legal adviser (they are drafts)
- [ ] A test booking, a test artwork order and a test quotation paid end-to-end in Razorpay test mode
- [ ] Switch to live Razorpay keys
