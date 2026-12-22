# Portfolio studio

Run `npm ci` and `npm run dev`, then visit `/admin`. Use the verified owner's email and password. Change the password under **Profile → Change password**. The public contact field does not change the login.

## Publishing

Edit entries, change their order with the arrows, then use **Preview** and **Publish**. Drafts live in the current tab until publication. Publishing updates the connected Supabase project, including from local development. A newer revision in another tab prevents an accidental overwrite.

Images upload immediately to public storage, even before publishing. Discarding edits leaves uploaded files in storage. Use PNG, WebP or JPEG up to 5 MB. Under **Profile → CV · Google Drive link**, paste the PDF sharing URL, open it to check the document, then publish. Visitors need viewing access. The online résumé uses the published data.

## Project generator

In **Projects → Add**, enter a public GitHub repository and a public HTTPS landing page without query parameters. **Generate draft and cover** uses GitHub metadata, languages, README and server-rendered page text to draft the title, headline, description, features, challenge, stack and tags. Period and Role stay manual. Check the facts before publishing, especially for JavaScript-only sites.

The browser sends the public deployment URL to Thum.io for a rendered screenshot and saves the cover in public Supabase storage. Review the preview for loading screens, sign-in prompts or cookie banners. **Capture cover** retries without changing the text. You can also upload a replacement.

Use the Vite development server or Netlify Functions. Set GROQ_API_KEY in .env.local and the Netlify Functions environment, optionally GROQ_MODEL. Public excerpts go to Groq. A failed AI request leaves the draft untouched. Keep keys out of VITE variables.

## Supabase

The connected project already has the migrations and owner account. The .env file contains only public client configuration. For another project, review the email in the owner migration before applying migrations in order, then update both client and function configuration. Only the confirmed owner's UUID can publish or upload.

For Google login, register the Supabase callback in a Google OAuth web client, then configure the client ID and secret in Supabase Authentication → Providers → Google. The callback for this project is `https://acfbpqdpigduqnsaocyh.supabase.co/auth/v1/callback`. Allow the exact site URL ending in `/admin` in Supabase redirect settings for each deployment and development origin. The login page shows Google when the provider is enabled. Use the verified owner account.

## Checks

Run `node --test tests/analyze.test.mjs`, `npx tsc --noEmit` and `npm run build`.
