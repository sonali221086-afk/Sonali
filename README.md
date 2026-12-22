# Fieldnote Roasters

Static frontend + Vercel serverless API + Supabase (Postgres).

## Setup
1. Supabase: create a project, open SQL Editor, run `supabase/schema.sql` and `supabase/settings.sql`.
2. Supabase: Table Editor > `settings` > `whatsapp_number`, set your number with country code (digits only, e.g. `919876543210`) to override the fallback in `js/main.js`. Leave it blank to use the fallback number.
3. Supabase: Project Settings > API. Copy the Project URL and the `service_role` key.
4. Push this folder to GitHub, import it in Vercel (Framework Preset: Other, no build command).
5. Vercel: Settings > Environment Variables. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, then redeploy.

## Local test
npm i -g vercel && npm install && cp .env.example .env.local (fill in) && vercel dev

## API
- GET  /api/products  -> active products
- GET  /api/settings  -> public settings (`whatsapp` number, or `null`)
- POST /api/contact   -> { name, email, message } saved to `messages`

Read messages in Supabase: Table Editor > messages.
