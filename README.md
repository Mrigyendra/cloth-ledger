# Cloth Ledger — Daily Book

A Next.js web app for a clothes wholesale business: daily cash/online income
& expenses side by side, plus a credit customer ledger.

## Features
- Today's dashboard: cash vs online income/expense, side by side, with net total
- Add income/expense entries in one tap (cash or online)
- Credit customers: track who owes you, record new credit sales and payments
- Full transaction history with date range + cash/online filters
- Each staff login only sees their own entries; **admins see everyone's data**
  on a dedicated **Admin Dashboard** with charts (daily income/expense trend,
  cash vs online split, per-staff breakdown, top credit customers)
- Login-protected (only you/your staff can see the data)
- Installable on a phone home screen like an app (PWA)

---

## Part 1 — Set up the database (Supabase, free)

1. Go to **supabase.com** and sign up (free plan is enough for this).
2. Click **New project**. Pick a name (e.g. `cloth-ledger`), set a database
   password (save it somewhere safe), pick a region close to you (e.g.
   Singapore for South Asia), and create it. Wait ~2 minutes for it to spin up.
3. In the left sidebar, open **SQL Editor** → **New query**.
4. Open the file `supabase/schema.sql` from this project, copy all of it,
   paste it into the SQL editor, and click **Run**. This creates your tables
   (`transactions`, `customers`, `credit_entries`) with security rules already
   applied.
5. In the left sidebar, go to **Project Settings → API**. Copy two values —
   you'll need them in Part 3:
   - **Project URL**
   - **anon public** key
6. Go to **Authentication → Providers** and make sure **Email** is enabled
   (it is by default). Optionally, under **Authentication → Settings**, turn
   off "Confirm email" if you want to skip email verification for your own
   staff accounts (simpler for a small internal tool).

## Part 2 — Get the code onto GitHub

1. Create a free account at **github.com** if you don't have one.
2. Create a new empty repository, e.g. `cloth-ledger`.
3. On your computer, unzip the project folder you downloaded from this chat,
   then run:
   ```bash
   cd cloth-ledger
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/cloth-ledger.git
   git push -u origin main
   ```

## Part 3 — Deploy on Vercel (free, mobile-ready automatically)

1. Go to **vercel.com** and sign up using your GitHub account.
2. Click **Add New → Project**, then select your `cloth-ledger` repo.
3. Before deploying, open **Environment Variables** and add:
   | Key | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | the Project URL from Part 1 step 5 |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the anon public key from Part 1 step 5 |
4. Click **Deploy**. In about a minute you'll get a live URL like
   `https://cloth-ledger-yourname.vercel.app`.
5. Open that URL — you'll see a sign-in screen. Click "Create one" and sign
   up with your own email/password. That becomes your login going forward.

That's it — no server to manage. Vercel handles HTTPS, uptime, and scaling.

## Part 4 — Use it on your phone like an app

1. Open your live Vercel URL in your phone's browser (Chrome on Android,
   Safari on iPhone).
2. Tap the browser menu → **Add to Home Screen** (iPhone: Share → Add to
   Home Screen).
3. It'll now sit on your home screen with an icon and open full-screen, no
   browser bar — just like a native app. Works over normal mobile data/WiFi
   since it's a live website.

## Day-to-day use
- **Today tab**: add each sale/expense as it happens, tagging it cash or
  online. The two columns update instantly.
- **Credit Customers tab**: add a customer once; every time they buy on
  credit, log a "New sale" against them (balance goes up); when they pay,
  log a "Payment" (balance goes down).
- **Transactions tab**: review any date range, filter by cash/online, delete
  mistaken entries.

## Running it locally first (optional, to preview before deploying)
```bash
npm install
cp .env.local.example .env.local   # then fill in your Supabase values
npm run dev
```
Visit `http://localhost:3000`.

## Adding a staff member later
Have them open the app and use "Create one" on the sign-in screen with their
own email. Each person only sees their own entries by default.

## Part 5 — Enable per-user data + an admin dashboard

1. In Supabase, open **SQL Editor → New query**.
2. Copy everything from `supabase/migration_admin.sql` in this project, paste
   it in, and click **Run**. This adds a `profiles` table, makes each
   person's data private to them, and lets admins see everything.
3. Find your own user ID: **Authentication → Users**, copy the UUID next to
   your email.
4. Run this one line (replace the placeholder) to make yourself an admin:
   ```sql
   update profiles set is_admin = true where id = 'PASTE-YOUR-USER-ID-HERE';
   ```
5. Redeploy or just refresh the live site and sign in again — you'll now see
   an **Admin Dashboard** tab in the nav with charts covering everyone's
   entries. Regular staff logins won't see that tab at all.

To make someone else an admin later, run the same `update profiles set
is_admin = true where id = '...'` with their user ID instead.
test
