# Portfolio studio

Run `npm ci` and `npm run dev`, then visit `/admin`. Use the verified owner's email and password. Change the password under **Profile → Change password**. The public contact field does not change the login.

## Publishing

Edit entries, change their order with the arrows, then use **Preview** and **Publish**. Drafts live in the current tab until publication. Publishing updates the connected Supabase project, including from local development. A newer revision in another tab prevents an accidental overwrite.

Images upload immediately to public storage, even before publishing. Discarding edits leaves uploaded files in storage. Use PNG, WebP or JPEG up to 5 MB. The résumé link points to a separate document. The online résumé uses the published data.

## Project generator

In **Projects → Add**, enter a public GitHub repository URL and a public HTTPS deployment without query parameters. The generator reads repository metadata, languages, README and server-rendered page content. It does not run site scripts. Review the draft, especially on JavaScript-only sites where only page metadata may be visible. Supply the project screenshot, dates and personal role yourself.

The Vite development server and Netlify Function handle generation. A static build alone cannot run it. Set `GROQ_API_KEY` in .env.local for development and in the Netlify Functions environment for production. Optionally set `GROQ_MODEL`. With a key, public project excerpts are sent to Groq. If the model is unavailable, the generator extracts text directly. Keep server keys out of VITE variables.

## Supabase

The connected project already has the migrations and owner account. The .env file contains only public client configuration. For another project, review the email in the owner migration before applying migrations in order, then update both client and function configuration. Only the confirmed owner's UUID can publish or upload.

For Google login, register the Supabase callback in a Google OAuth web client, then configure the client ID and secret in Supabase Authentication → Providers → Google. The callback for this project is `https://acfbpqdpigduqnsaocyh.supabase.co/auth/v1/callback`. Allow the exact site URL ending in `/admin` in Supabase redirect settings for each deployment and development origin. The login page shows Google when the provider is enabled. Use the verified owner account.

## Checks

Run `node --test tests/analyze.test.mjs`, `npx tsc --noEmit` and `npm run build`.
