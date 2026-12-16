# Setup checklist

**Assisted Shopping Platform: ComproParaTi** · **Version:** 1.1 · **Date:** December 16, 2026

Part of the project documentation ([readme](../readme.md)). The steps that can't be automated ([Infrastructure §7](06-INFRASTRUCTURE.md#7-configuration)), in the order to do them. Each step ends with how to tell it worked. What each variable means is in [Infrastructure §7](06-INFRASTRUCTURE.md#7-configuration); this checklist says where its value comes from.

Secrets go only in a local `.env` and in Vercel. Never paste one into the repository, an issue, a pull request, or a chat.

---

## 1. Google sign-in on localhost

Optional for development: the development-only sign-in needs no Google credentials ([Infrastructure §2](06-INFRASTRUCTURE.md#2-environments)). Do this section before [section 3](#3-google-sign-in-in-production), so that a problem with Google is found on localhost.

### 1.1 Google Cloud project and consent screen

1. In the [Google Cloud console](https://console.cloud.google.com/), create a project named `ComproParaTi`, or select it if it exists.
2. Open **Google Auth Platform**. If it asks to get started, enter the app name `ComproParaTi`, a user support email, the audience **External**, and a contact email. Leave the logo and the app domain fields empty for now: they are filled in once the app is deployed, for brand verification ([section 3.4](#34-brand-the-consent-screen)).
3. In **Data access**, leave the scopes empty. Better Auth asks for `openid`, `email`, and `profile`, which need no review.
4. In **Audience**, leave the publishing status as **Testing**, and under **Test users** add each Google account that will sign in locally.

**Worked if:** **Audience** shows **Testing** and lists your account as a test user.

### 1.2 Development OAuth client

1. In **Google Auth Platform → Clients**, choose **Create client**, with the type **Web application** and the name `ComproParaTi development`.
2. Under **Authorized JavaScript origins**, add `http://localhost:3000`.
3. Under **Authorized redirect URIs**, add `http://localhost:3000/api/auth/callback/google`.
4. Create it, and copy the client ID and the client secret.
5. In your `.env`, set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to them. Leave `APP_URL=http://localhost:3000`.
6. Restart `npm run dev`.

**Worked if:** Welcome at <http://localhost:3000> offers Google sign-in, and:

- Signing in with a test user who has never used the local app returns to the app signed in, on One last step.
- After completing One last step and signing out, signing in again with the same account goes straight into the app.

A Google error page that mentions `redirect_uri_mismatch` means the redirect address in step 3 doesn't match `APP_URL` exactly; one that says access is blocked means the account isn't a test user.

## 2. Production database

1. In [Neon](https://console.neon.tech/), create a project named `comproparati` on the Free plan, with Postgres at the latest version Neon offers and the region **AWS US East 2 (Ohio)**, next to the app's functions, which [`vercel.json`](../vercel.json) runs in Vercel's Cleveland region (`cle1`).
2. In the project's **Connect** dialog, choose the default branch and database, turn on **Connection pooling**, and copy the connection string. You use it in two forms:
   - **For `psql`:** the string exactly as Neon gives it, with `sslmode=require`. `psql` needs a root certificate file for `verify-full`.
   - **For `DATABASE_URL` in Vercel** ([Architecture §3](03-ARCHITECTURE.md#3-technical-decisions)): the same string with `sslmode=require` changed to `sslmode=verify-full`, which checks Neon's certificate and host name. The database driver treats `require` the same way today, but its next major version will not.
3. Don't run migrations or the seed: the first deployment applies the migrations, and production never has seed data.

**Worked if:** `psql "<Neon's connection string>" -c '\dt'` connects and lists no tables. After the first deployment, its build log shows no warning about SSL modes.

## 3. Google sign-in in production

Needs the public URL, `https://app.comproparati.com`, on the registered domain ([PRD §10](01-PRD.md#10-open-questions), question 1). Add it to the Vercel project first ([section 4](#4-vercel-project), steps 1 to 3).

### 3.1 Production OAuth client

1. In the same Google Cloud project, **Google Auth Platform → Clients → Create client**, type **Web application**, named `ComproParaTi production`.
2. Under **Authorized JavaScript origins**, add the public URL, `https://app.comproparati.com`.
3. Under **Authorized redirect URIs**, add the public URL followed by `/api/auth/callback/google`.
4. Create it, and keep the client ID and secret for [section 5](#5-production-variables). Don't add localhost addresses to this client, or the public URL to the development one.

**Worked if:** **Clients** lists both clients, each with only its own addresses.

### 3.2 Publish the consent screen

In **Audience**, choose **Publish app** and confirm. The status becomes **In production**, and any Google account can sign in. With only the basic scopes, Google asks for no verification to publish; if the console asks for a review of scopes, stop, since another scope was added. Test users no longer matter. Until the brand is verified ([section 3.4](#34-brand-the-consent-screen)), Google's sign-in screen doesn't show the app's name or logo.

**Worked if:** **Audience** shows **In production**.

### 3.3 Verify the domain

Google verifies the brand only for domains its owner has verified. Do this with the Google account that owns the Cloud project.

1. In [Google Search Console](https://search.google.com/search-console), add a **Domain** property for `comproparati.com`.
2. Copy the TXT record it shows, and add it at the domain's DNS provider, on the root of `comproparati.com`.
3. Back in Search Console, choose **Verify**. DNS changes can take up to a day to be seen.

**Worked if:** Search Console lists `comproparati.com` as a verified property, and you are its owner.

### 3.4 Brand the consent screen

Needs the app deployed ([section 6](#6-deploy-and-check)), with the About page, the Privacy Policy, and the Terms of Service public at the public URL, and the domain verified ([section 3.3](#33-verify-the-domain)). Google checks that the home page says what the app does, explains why it asks for Google data, and links to the Privacy Policy, and doesn't accept a page that is only a sign-in page. The About page is that home page (FR-41).

1. In **Google Auth Platform → Branding**, fill in:
   - **App name:** `ComproParaTi`.
   - **User support email:** the support address, `support@comproparati.com`, if it is a Google group or an address of the account; otherwise the account's own address.
   - **App logo:** upload [design/brand/google-oauth-logo.png](../design/brand/google-oauth-logo.png), the 120 × 120 logo ([DESIGN.md, Logo](../DESIGN.md#logo)).
   - **Application home page:** `https://app.comproparati.com/about`.
   - **Application privacy policy link:** `https://app.comproparati.com/privacy`.
   - **Application terms of service link:** `https://app.comproparati.com/terms`.
   - **Authorized domains:** `comproparati.com`.
   - **Developer contact information:** the email address Google should write to about the project.
2. Save. Branding changes stay as a draft until they are verified.
3. In **Verification Center**, choose **Verify branding**, and answer any email Google sends. The automatic check often takes minutes, and a manual review up to a few business days.
4. When it passes, choose **Publish branding** if the console offers it.

**Worked if:** **Verification Center** shows the brand as verified, and signing in on the public URL shows Google's sign-in screen with the name ComproParaTi and the logo. If Google asks for changes to the home page or the policy, record them in a ticket ([work tickets](08-WORK-TICKETS.md)) before changing the app.

## 4. Vercel project

1. In [Vercel](https://vercel.com/new), on the Hobby plan, import the GitHub repository. Give Vercel access to this repository only.
2. Keep the framework preset **Next.js** and the root directory. Leave the build command alone: [`vercel.json`](../vercel.json) sets it to apply the migrations and then build ([Infrastructure §3](06-INFRASTRUCTURE.md#3-deployment-process)).
3. If Vercel offers to deploy on import, skip it or cancel it: the variables aren't set yet, and a commit without `vercel.json` builds without the migrations. Then, in **Settings → Domains**, add `app.comproparati.com` and create the DNS record Vercel shows at the domain's DNS provider: it is the public URL.
4. In **Settings → Build and Deployment**, check that the Node.js version is **26.x**, the version in [`.nvmrc`](../.nvmrc). In **Settings → Functions**, the region shows Cleveland (`cle1`), set by `vercel.json`.
5. In **Settings → Environments → Production**, check that the production branch is `main`. `vercel.json` turns off deployments from every other branch, since there is no preview environment ([Infrastructure §2](06-INFRASTRUCTURE.md#2-environments)).

**Worked if:** the project is linked to the repository, with production branch `main`, Node.js 26.x, and functions in `cle1`, and **Domains** shows `app.comproparati.com` as valid.

## 5. Production variables

In **Settings → Environment Variables**, add each variable for the **Production** environment only, so no other build can reach the production database. Mark each secret as **Sensitive**.

| Variable | Value | Set |
| --- | --- | --- |
| `DATABASE_URL` | The pooled connection string from [section 2](#2-production-database) | Now |
| `BETTER_AUTH_SECRET` | A new random value, for example from `openssl rand -base64 32`; never the local one | Now |
| `GOOGLE_CLIENT_ID` | The production client's ID from [section 3.1](#31-production-oauth-client) | Now |
| `GOOGLE_CLIENT_SECRET` | The production client's secret | Now |
| `APP_URL` | The public URL, `https://app.comproparati.com`, with no trailing slash | Now |
| `BLOB_READ_WRITE_TOKEN` | Created by connecting a Vercel Blob store to the project | When thumbnails are stored |
| `RESEND_API_KEY` | An API key with sending access, from [section 7](#7-resend-sending-domain) | When email is sent |
| `EMAIL_FROM` | A sender on the verified domain, such as `ComproParaTi <noreply@comproparati.com>` | When email is sent |
| `CRON_SECRET` | A new random value; Vercel Cron sends it to the daily email route | When the daily email ships |
| `SUPPORT_EMAIL` | `support@comproparati.com` ([PRD §10](01-PRD.md#10-open-questions), question 3). It must receive mail, or forward to a mailbox someone reads, for example through the DNS provider's email forwarding: the Privacy Policy and the Terms of Service publish it | Now: without it, those pages show the error screen |

Never set `DEV_SIGN_IN` in Vercel: the app refuses to start with it on outside localhost.

**Worked if:** the list shows the variables marked "Now", each for Production only, and no `DEV_SIGN_IN`.

## 6. Deploy and check

1. Deploy by merging a pull request into `main`. To deploy a branch before it is merged, such as for the first deployment, run `npx vercel@latest link` once and then `npx vercel@latest deploy --prod` from a checkout of that branch with no uncommitted changes, so the deployment matches the branch. The CLI uploads the whole local folder, including untracked files, and builds it on Vercel with the Production variables. It doesn't read `.gitignore`: [`.vercelignore`](../.vercelignore) keeps `.env` and other local secrets out of the upload, so add any new local secret file there too. `vercel link` may also add lines to `.gitignore`; remove them, since `.gitignore` already covers `.vercel/`.
2. In the deployment's build log, check that the migrations ran before `next build`.
3. Check the database: `psql "<Neon's connection string>" -c '\dt'` lists the app's tables, and `select count(*) from users` is 0 before anyone signs in.
4. Open the public URL ([Infrastructure §3](06-INFRASTRUCTURE.md#3-deployment-process), step 5):
   - Welcome loads, offers Google sign-in, and doesn't offer the development sign-in.
   - Signing in with a Google account that has never used the app lands on One last step; after completing it and signing out, signing in again goes straight into the app.
   - In the browser's developer tools, the session cookie is `HttpOnly`, `Secure`, and `SameSite=Lax`.
   - `/about`, `/privacy`, and `/terms` open without signing in and show `support@comproparati.com`, and an email to it arrives.

Then brand the consent screen ([section 3.4](#34-brand-the-consent-screen)).

If the build fails, Vercel keeps serving the previous deployment. If a deployment that succeeded misbehaves, use **Instant Rollback** on the previous one in **Deployments**.

## 7. Resend sending domain

Not needed until the app sends email.

1. In [Resend](https://resend.com/domains), add `comproparati.com`, or a subdomain such as `mail.comproparati.com`.
2. Add the DNS records Resend shows (SPF, DKIM, and the return path) at the domain's DNS provider.
3. Create an API key with sending access to that domain, and set `RESEND_API_KEY` and `EMAIL_FROM` in Vercel ([section 5](#5-production-variables)).

**Worked if:** Resend shows the domain as **Verified**.

## 8. Changing the domain

To serve the app at another address, change it in all three places, then redeploy:

1. Vercel: **Settings → Domains**, add the domain and its DNS records.
2. Google: in the production client ([section 3.1](#31-production-oauth-client)), replace the origin and the redirect address with the new domain.
3. Vercel: set `APP_URL` to the new address.

**Worked if:** signing in with Google works on the new address ([section 6](#6-deploy-and-check), step 4).
