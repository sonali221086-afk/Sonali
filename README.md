# Fieldnote Roasters

Static frontend + Vercel serverless API + Supabase (Postgres).

## Setup
1. Supabase: create a project, open SQL Editor, run `supabase/schema.sql`.
2. Supabase: Project Settings > API. Copy the Project URL and the `service_role` key.
3. Push this folder to GitHub, import it in Vercel (Framework Preset: Other, no build command).
4. Vercel: Settings > Environment Variables. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, then redeploy.

## Local test
npm i -g vercel && npm install && cp .env.example .env.local (fill in) && vercel dev

## API
- GET  /api/products  -> active products
- POST /api/contact   -> { name, email, message } saved to `messages`

Read messages in Supabase: Table Editor > messages.
