# CRDC website

Institution site for CRDC: consultancy booking with payments, artwork shop, commissions, custom materials, research laboratory, journal, gallery, education, and a full admin dashboard.

- **Setup (accounts, keys, going live, backups):** [docs/SETUP.md](docs/SETUP.md)
- **Design and architecture:** [docs/PROPOSAL.md](docs/PROPOSAL.md)
- **Starting content:** `src/content/seed.ts` (copied to the database by `npm run seed`, then edited in `/admin`)
- **Add a new admin-managed content type:** add a table in a migration and describe it in `src/lib/admin/collections.ts`

```bash
npm install && npm run dev      # preview mode works without any keys
npm run typecheck && npm test && npm run build
```
