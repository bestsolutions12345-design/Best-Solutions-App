# Best Solutions

Home services for Anand: a **customer app** and a **partner app** (Android, Expo / React Native) and an
**admin dashboard** (Next.js), all on **Supabase**.

```
apps/customer     Expo app: book services            (package com.bestsolutions.customer)
apps/partner      Expo app: service partners          (package com.bestsolutions.partner)
apps/admin        Next.js admin dashboard             (deploy on Vercel, root folder apps/admin)
packages/shared   Types, booking rules, prices, catalogue, theme (used by all three)
packages/mobile   Supabase client, sign-in, UI pieces shared by the two Expo apps
supabase/         Database migrations (tables, security rules, starting catalogue)
scripts/          Seed generator and database security tests
docs/             Build plans (PLAN-10-DAYS.md, BUILD-PLAN.md)
```

## Commands (run in this folder)

| Command | What it does |
|---|---|
| `pnpm install` | Install everything |
| `pnpm customer` | Start the customer app dev server (open it in the development build on your phone) |
| `pnpm partner` | Start the partner app dev server |
| `pnpm admin` | Start the admin dashboard at http://localhost:3000 |
| `pnpm typecheck` | Check all code for type errors |
| `pnpm db:test` | Run the database security tests (no internet needed) |
| `pnpm db:push` | Send new migrations to the Supabase project |
| `pnpm db:types` | Regenerate database types after a migration |

## One-time setup

### 1. Database
```powershell
npx supabase login
npx supabase link --project-ref jaqkxtvwodkkuxucodvb
npx supabase db push
```
`link` asks for the **database password** you saved when you created the project.

### 2. Supabase dashboard settings
- **Authentication → Sign In / Providers → Email**: for testing, turn **off** "Confirm email"
  (otherwise each new account must click an email link first). The WhatsApp check confirms customers' numbers anyway.
- **Authentication → URL Configuration → Site URL**: set to the admin site's address once it is on Vercel.

### 3. Owner (admin) account
1. Supabase dashboard → **Authentication → Users → Add user**: your email + a strong password, tick "Auto confirm".
2. **SQL Editor**, run (with your email):
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   delete from public.customers where id = (select id from public.profiles where email = 'you@example.com');
   ```
3. Sign in at the admin dashboard. Office staff: same steps with `role = 'staff'` (staff can't change roles).

### 4. Android development builds (one per app)
```powershell
eas login
cd apps/customer; eas init; eas build --profile development --platform android
cd ../partner; eas init; eas build --profile development --platform android
```
Install each APK from the link / QR code EAS gives you. Then `pnpm customer` (or `pnpm partner`) and open the app:
it connects to the dev server on your computer (phone and computer on the same Wi-Fi).
A new build is only needed when native libraries change; screen changes load instantly.

## Security model (short)
- Apps use only the **publishable** key. Never put the secret / service-role key in an app or in Git.
- Every table has **Row Level Security**: customers see only their own data, partners only their jobs,
  staff see everything. Roles are set by the owner only.
- Job OTPs are in a separate table partners can never read; starting / finishing a job is checked on the server.
- `pnpm db:test` proves these rules (39 checks) before every database change.
