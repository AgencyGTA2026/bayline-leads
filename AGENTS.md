# Bayline Leads

Standalone Next.js App Router app with npm and TypeScript. See README.md for setup. The target hostname is leads.baylinedigital.com. The main marketing site lives separately.

- Keep the signup form, trade selector, optional price survey, referral tracking and linked sample PDF working.
- Use synthetic data for local testing. Keep secrets, private signup records and database files out of source control, logs and client bundles.
- Run npm test and npm run build for application changes. For UI changes, check phone and desktop widths and the signup confirmation dialog.
- Production supports Supabase or a persistent single-server SQLite file. Changes to the stored fields should update both database paths and the tests.
