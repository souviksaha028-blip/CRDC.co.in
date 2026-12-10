# CRDC: design and technical proposal

## 1. Brand identity

**Positioning.** CRDC is presented as an institution, not a shop: a studio, laboratory, consultancy and archive joined to one founding story. The tone is calm, exact and unhurried, like a museum label or a library catalogue.

**Name.** The initials CRDC stand alone everywhere. No expansion is invented; About says the full form will be announced when it is formally established.

**Wordmark.** A custom SVG (`src/components/Brand.tsx`). The four letters hang from a continuous headline bar, the way Bengali and Devanagari letters hang from the *matra* and Tibetan *uchen* letters sit under their head-stroke. Terminals are wedge-cut like Kutil and inscriptional forms, and the C opens with a hook. It stays a Latin, readable "CRDC" while carrying the structure of the scripts that inspired it. The owl seal you supplied is kept as an optional secondary mark. A small square seal ("C" inside a frame) is used for the favicon and the admin.

**Typography.** Tiro Bangla (Latin cut) for headings: it was designed to sit beside Bengali script, so it has the inscriptional character the brief asks for, and Bengali text can be added later in the same family. Instrument Sans for body text and interface: plain and very readable. Headings carry a thin overline, a quiet echo of the headline bar.

**Colour.** Midnight `#0f1530`, matte ultramarine `#26358f`, antique ivory `#f3eee3`, marble white `#fbfaf7`, parchment `#e7ddc7`, charcoal ink, antique gold `#a8894f` used only for fine rules and accents, plus earth pigments (ochre, terre verte, malachite) for status and detail. No gradients and no shine. All colours can be changed in Admin → Settings.

**Imagery.** Only real work and real studio photographs. No stock images and no generated illustration. Close-up marble surfaces stand in for decoration.

## 2. Homepage concept: "Entering the archive"

1. **Opening.** A full-bleed close-up of etched marble, the wordmark settling into place, the line "An institution for art, material, research and perception", and the first philosophy quotation.
2. **Where material meets meaning.** The origin in two paragraphs, with a link to the full story.
3. **Philosophy.** Six paired principles (art and science, creation and destruction…) on midnight.
4. **The collection.** Four works hung like a gallery wall, with museum-style labels.
5. **The laboratory.** Current research with honest evidence labels (hypothesis, preliminary, verified).
6. **Consultancy.** The seven disciplines as a quiet index.
7. **Journal.** Recent writing.
8. **Commission, materials, collaborate.** Three ways to work with CRDC.
9. **Archive strip.** A horizontal scroll through the gallery.

## 3. Sitemap

Top navigation is kept to six groups:

- **Institution**: About (origin, mission, vision, philosophy, history timeline, objectives) · Founder (biography, statement, CV) · Concepts · Contact
- **Collection**: Gallery and archive · Acquire artwork (shop, artwork pages, cart, checkout, order tracking) · Commission
- **Laboratory**: Research archive (project pages with dated notes) · Material encyclopedia · Custom materials (configurator)
- **Consultancy**: 7 categories, 8 services, booking, booking confirmation
- **Learn**: Education and workshops (registration and payment) · Collaborate (with a research submission portal)
- **Journal**: entries with categories and tags
- Footer: newsletter, policies (privacy, terms, refunds and cancellation), admin
- Private: `/admin` dashboard, `/quote/[link]` client quotation and payment, `/booking/[ref]`, `/order/[ref]`

## 4. Technology

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript | Fast, server-rendered pages that search engines read well; one codebase for site, admin and API |
| Styling | Plain CSS with design tokens | Brand colours are variables the admin can change |
| Database, sign-in, files | Supabase (Postgres, Auth, Storage) | Row-level security on every table; managed backups |
| Payments | Razorpay | UPI, cards, net banking and international cards; INR-first |
| Email | Resend | Confirmations, receipts, quotation links |
| Editor | TipTap | Rich text with images, video embeds and captions |
| Hosting | Vercel | Image optimisation, HTTPS, global CDN |

Security: secrets live only in server environment variables; service-role access only in server code; every visitor write goes through validated server routes (zod), rate limits and a honeypot; rich text is sanitised; enquiry uploads go to a private bucket through signed URLs; admin roles are checked in the database (RLS) and again on the server; security headers are set.

## 5. Database and booking architecture

Main tables (see `supabase/migrations/0001_init.sql`): `profiles` (staff roles: owner, manager, editor, viewer), `site_settings`, `page_blocks`, `history_entries`, `cv_entries`, `media`, `service_categories`, `services`, `booking_settings`, `availability_rules`, `availability_overrides`, `customers`, `bookings`, `artworks`, `orders`, `order_items`, `enquiries`, `material_pricing`, `quotes`, `payments`, `posts`, `research_projects`, `research_notes`, `materials_encyclopedia`, `concepts`, `gallery_items`, `workshops`, `workshop_registrations`, `projects`, `publications`, `membership_plans`, `memberships`, `newsletter`, `audit_log`.

**Booking flow.**
1. The client picks a service, format, date and time. Slots are computed from weekly hours, date exceptions, minimum notice, booking window, buffer, daily maximum and existing bookings, all in studio time (Asia/Kolkata). The client sees times in their own zone.
2. On "Pay and confirm" the server recomputes availability and the price (the browser's figures are never trusted), then creates a **hold** through `create_booking_hold`.
3. A Postgres **exclusion constraint** on the session-plus-buffer time range makes overlapping live bookings impossible, even if two people click at the same moment.
4. A Razorpay order is created for the held booking. The hold expires after 15 minutes if unpaid.
5. Only after the server verifies Razorpay's signature (or the signed webhook arrives) is the booking **confirmed**, a reference like `CRDC-B-7K4Q2M` issued and the confirmation emailed with the cancellation policy. A payment that arrives after the slot was lost is flagged **needs attention** for a refund, never silently confirmed.

The same payments table and verification serve artwork orders (artworks are reserved during checkout), quotation deposits and balances, and workshop seats.

**Quotations.** Commissions and research-based materials never get an automatic fixed price. The admin builds a quotation from line items, sets a deposit, and sends a private link; the client pays the deposit and later the balance online.

## 6. Roadmap

| Phase | Scope | Status |
|---|---|---|
| 1. Brand and foundation | Identity, design system, layout, navigation, database, security | Built |
| 2. Institutional content | Home, About, Founder, Concepts, Gallery, Journal, Laboratory, Encyclopedia | Built |
| 3. Commercial | Consultancy booking, Razorpay, shop and orders, commissions, material configurator, quotations, workshops | Built; goes live once keys are added |
| 4. Admin | Dashboard, every content and business table, media library, settings, availability, staff roles | Built |
| 5. Advanced | Memberships (tables ready), members-only library, digital library of publications, Bengali language version, rescheduling by the client, exhibition archive pages | Next |
