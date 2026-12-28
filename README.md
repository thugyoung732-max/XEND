# XEND

XEND is a separate Next.js wallet-ledger application based on the PAYSAFE application foundation. It has its own brand, session cookie, database connection, and deployment.

## Deploy to Vercel

1. Import `thugyoung732-max/xend` into Vercel.
2. Keep the **Root Directory** as `./` (the Next.js app and `package.json` are at the repository root).
3. Choose the Next.js framework and leave the build command as configured in `vercel.json`.
4. Add the environment variables below.
5. Deploy. The configured build command runs `prisma db push` against the separate XEND database before building the app.

## Required environment variables

- `DATABASE_URL`: Supabase Transaction Pooler connection string (normally port 6543). The Prisma runtime adapter adds PgBouncer-compatible options for this port.
- `DIRECT_URL`: Supabase direct database connection string (port 5432), or the Supabase Session Pooler connection string on port 5432 if the Vercel build environment cannot reach the direct host.
- `AUTH_SECRET`: a unique random secret of at least 32 characters. Never reuse the PAYSAFE secret.

Optional:
- `SITE_URL`: the deployed XEND origin, including `https://`. If omitted, Vercel's deployment URL is used.

Do not put secrets in GitHub or commit a real `.env` file.

## First admin account

1. Deploy XEND and open its public URL.
2. Create your own account through the signup page.
3. In the XEND Supabase project, open **SQL Editor** and run this statement after replacing the email:

```sql
UPDATE "User"
SET "isAdmin" = TRUE
WHERE "email" = 'YOUR_EMAIL_ADDRESS';
```

4. Sign out and sign back in, then open `/admin`.

Only promote an account you control. XEND's database must remain separate from PAYSAFE's database.

## Pay Now behaviour

Pay Now is an admin-configured external HTTPS link attached to withdrawal requests. Admins can set a global link or an individual account override. A customer sees **Pay Now** on an eligible pending withdrawal. The link opens an external payment website; XEND does not receive or verify payment confirmation automatically. Admins must review and resolve the request in the admin console.

## Wallet and payment limitations

The current application is an internal wallet ledger/simulation. Its balance changes are recorded in XEND's database; it does not itself send bank transfers or disburse funds. Connecting Supabase and deploying to Vercel does not create a real payment-processor integration.

## Home-screen installation

XEND includes a web app manifest and iOS web-app metadata. On iPhone, open the deployed site in Safari, tap **Share**, choose **Add to Home Screen**, then tap **Add**. On supported Android browsers, use the **Install XEND** prompt or the browser menu's install option.
