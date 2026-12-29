# Bayline Leads — Ontario Construction Brief

This is a standalone Next.js project for leads.baylinedigital.com. Open this folder in Codex as its own project. It includes the original landing page, excavator artwork, local fonts, three-page sample, waitlist form, optional trade and $79 CAD/month survey, and referral tracking. It starts with an empty database. No private records or credentials are included. The app can email the owner when someone joins. It sends no subscriber emails and collects no payments.

## Local preview

Use Node.js 24 and npm. In the directory containing package.json, run:

    npm ci
    npm run dev -- --hostname 127.0.0.1

Open http://127.0.0.1:3000/?utm_source=whitby_demo and use a fake address like demo@example.com. Open the sample, join the waitlist and submit a trade and price preference. Stop with Ctrl+C. Local development with all environment variables blank creates .local/leads.sqlite on the first event. The folder is ignored by Git. No external account is required. Run npm test and npm run build to check the project.

## Vercel and Supabase setup

**Keep review local until the owner approves public deployment.** The first Vercel deployment can be public on a `vercel.app` address before custom DNS exists. [Standard Protection](https://vercel.com/docs/deployment-protection) leaves production domains public. A private repository only protects the source code.

### 1. Prepare a dedicated Supabase project

1. In the [Supabase dashboard](https://supabase.com/dashboard), create a separate project for Bayline Leads. Store the database password in a password manager. Limit dashboard access to people who need the contact list.
2. In Data API settings, enable the Data API and include `public` in exposed schemas. You can disable automatic exposure of new tables. The [setup script](supabase.sql) grants access explicitly.
3. Open SQL Editor → New query. Paste the entire contents of `supabase.sql` and run it once in the new project. This creates `waitlist`, `activity` and the `bayline_interest` function. It also enables row level security and restricts [API access](https://supabase.com/docs/guides/api/securing-your-api).
4. Run the whole [verification script](tests/supabase.sql) in a second SQL Editor tab. Expect `Passed. Synthetic writes rolled back.` It checks permissions, duplicate signups, survey edits and event counts. Stop if the script reports an error. This checks the database independently of Vercel.
5. Find the project's HTTPS URL under Connect and its [secret key](https://supabase.com/docs/guides/getting-started/api-keys) under Project Settings → API Keys. Create a dedicated server key if needed. It bypasses row level security. Keep it in Supabase until you can enter it directly in Vercel.

### 2. Prepare a private GitHub repository

This folder may sit inside a different Git repository. Check the root before staging anything. Leave the main marketing project and its remote alone.

1. Create an [empty private repository](https://github.com/new) called `bayline-leads` under the intended account. Leave README, license and gitignore initialization off. Keep deployment integrations disconnected.
2. Open a terminal in **Bayline-Leads**. For a new checkout without its own `.git`, initialize a standalone repository here.

   ```sh
   git init -b main
   git rev-parse --show-toplevel
   git remote -v
   ```

3. Continue only if the root ends in `/Bayline-Leads` and there is no existing remote. Stage the project files and inspect the list.

   ```sh
   git add .env.example .gitignore .nvmrc .vercelignore AGENTS.md README.md app lib public tests next.config.ts package.json package-lock.json supabase.sql tsconfig.json
   git diff --cached --name-only
   ```

4. Only the empty `.env.example` belongs in Git. Check for unexpected files, exports, keys and databases. Replace `OWNER` with the GitHub account or organization and confirm the destination is private before [pushing](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github).

   ```sh
   git commit -m "Prepare standalone Bayline Leads for Vercel"
   git remote add origin https://github.com/OWNER/bayline-leads.git
   git push -u origin main
   ```

5. Keep this directory out of commits made from the parent marketing repository. Never run the commands above from the parent.

### 3. Review Vercel settings

**Stop before Deploy.** Wait for explicit approval before connecting automatic deployments or starting any hosted build. Keep production secrets out of local files, preview builds, chat, logs, screenshots and browser code.

After approval, open [New Project](https://vercel.com/new), grant GitHub access to just the private repository and import it. Choose Next.js, root `./`, production branch `main` and [Node.js 24.x](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions). Keep the npm lockfile and use `npm run build`. The project script uses webpack. Leave the output directory at its framework default.

Add these [environment variables](https://vercel.com/docs/environment-variables) to **Production only**. If the import form applies variables to all environments, use the project's scoped Environment Variables settings before supplying a real secret. A deployment missing either value cannot accept signups.

| Variable | Production value |
| --- | --- |
| `SUPABASE_URL` | `https://YOUR_PROJECT_REF.supabase.co` from the same project, without an API path |
| `SUPABASE_SECRET_KEY` | The server key beginning with `sb_secret_`, stored as [Secret](https://vercel.com/docs/environment-variables/sensitive-environment-variables) |
| `BAYLINE_SQLITE_PATH` | Omit this variable entirely |

Never add a `NEXT_PUBLIC_` prefix. The browser sends JSON to `POST /api/interest`. Only the server writes to Supabase. It inserts signups into waitlist and uses the RPC for surveys and activity. Use a separate Supabase project for preview writes or leave preview variables unset. Redeploy after changing variables. [Connected Git pushes](https://vercel.com/docs/getting-started-with-vercel) can trigger deployments, including production updates from `main`.

#### Private signup alerts

Set `RESEND_API_KEY` (send-only), `RESEND_FROM_EMAIL` (verified sender) and `SIGNUP_ALERT_TO` (one owner inbox) as Production secrets. Redeploy after any change. Leave all three unset to disable alerts.

For Supabase signups, the server asks PostgREST to ignore email conflicts and return only the creation timestamp. A new row schedules an owner email after the response. Duplicates, surveys, analytics, manual database inserts and local SQLite signups do not trigger mail. The alert contains the referral tag, Toronto time and a link to the private Supabase table editor. Never put personal information into campaign tags.

Email is best effort. Temporary failures retry twice with the same Resend idempotency key. Check Vercel logs for "Signup saved but owner notification failed" and use Supabase as the source of truth. A mail failure does not roll back the signup. A production test with a fresh synthetic address will generate a real owner email.

### 4. Verify the hosted app after approval

1. Before promoting the link, configure a [Vercel Firewall rate limit](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) on POST requests to `/api/interest`. Allow for several requests per visitor. Leave request bodies and sensitive headers out of logs and analytics.
2. Open a fresh browser session at the deployment URL with `/?utm_source=qa_launch`. Use a unique synthetic address under `example.com`. View the sample, switch trades, open the PDF, join, enter Grading and select the first price option.
3. Open `/?utm_source=qa_repeat` and submit the same email in different case. Try a different survey response. Both signups should look successful. In the private SQL Editor, check only the synthetic address by replacing the example below.

   ```sql
   select count(*) as rows_for_test,
          count(*) filter (where source='qa_launch' and trade='Grading'
            and pilot_79_cad='interested' and edit_id is null) as original_saved
   from public.waitlist where email='replace-with-test-address@example.com';

   select source, event, count from public.activity
   where source in ('qa_launch','qa_repeat') and day=(now() at time zone 'utc')::date
   order by source, event;
   ```

4. Expect both signup counts to be 1. Look for `visit`, `sample` and `pdf` under `qa_launch` and a visit under `qa_repeat`. Exclude these test tags from reporting. A GET on `/api/interest` should return 405. A 503 on a valid POST means the write failed. Check variable scope, the project URL/key pair, Data API settings and the SQL check before retrying.
5. Test production in a signed-out browser. Confirm preview links require authorization before sharing them. The landing page needs JavaScript to save a signup. With scripts disabled, the form uses POST to keep the email out of URLs and the API rejects the non-JSON submission.

### 5. Connect leads.baylinedigital.com after approval

1. In the new Vercel project's Settings → Domains, add only `leads.baylinedigital.com` to production.
2. At the current DNS provider, inspect existing `leads` records. Resolve conflicts with the owner before replacing anything. Create a CNAME with host `leads` and the **exact target displayed by Vercel**. Some providers require the full name. Follow any [verification instructions](https://vercel.com/docs/domains/working-with-domains/add-a-domain) for this hostname.
3. Leave the apex, `www`, nameservers and mail records unchanged. Wait for Vercel to confirm valid DNS and HTTPS. Open `https://leads.baylinedigital.com` signed out and repeat the synthetic check with fresh tags and a new test address before sharing.

## Alternative hosting on one Node server with persistent storage

Run npm ci and npm run build. Set BAYLINE_SQLITE_PATH to the absolute path of a private writable database file outside the web root and deployment directory, for example /var/lib/bayline/leads.sqlite. Create the parent directory and restrict access to the app user. Leave both Supabase variables unset. Start the process with npm run start -- --hostname 127.0.0.1 behind your HTTPS reverse proxy. Point only the leads subdomain at that host using its DNS instructions. Use a process manager and regular SQLite backups. Use this mode only on a single server with persistent disk. A production build without a configured database returns 503 for writes.

## Reviewing interest

The waitlist table has one row per normalized email. Source is taken from utm_source on the first signup. The survey is optional. Existing addresses cannot overwrite earlier responses by resubmitting the form. The activity table contains daily event counts in UTC, not unique visitor counts. There is no public read endpoint or admin UI.

Try different links per channel, e.g. /?utm_source=whitby_counter and /?utm_source=durham_facebook. Only letters, numbers, hyphens and underscores are accepted, up to 35 characters. Keep personal information out of these tags. To compare channels, run the following in Supabase SQL Editor or a trusted local SQLite client:

    SELECT source, COUNT(*) AS signups,
      SUM(CASE WHEN pilot_79_cad = 'interested' THEN 1 ELSE 0 END) AS would_consider_paying
    FROM waitlist GROUP BY source ORDER BY signups DESC;

For your private contact list, select email, signed_up_utc, trade, pilot_79_cad and source from waitlist. Keep all exports private. The pilot is an interest check only. Check the dated examples in the page and PDF before sharing. Apply abuse controls on POST /api/interest at the host before promoting publicly. The built-in honeypot and validation do not stop all bots.
