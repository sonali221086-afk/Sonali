# Fieldnote Roasters

Static frontend + Vercel serverless API + Supabase (Postgres + Storage) + admin dashboard at /admin.

## Setup
1. Supabase: create a project, open SQL Editor, run `supabase/schema.sql`, then `supabase/admin.sql`.
2. Supabase: Project Settings > API. Copy the Project URL and the `service_role` key.
3. Push this folder to GitHub, import it in Vercel (Framework Preset: Other, no build command).
4. Vercel: Settings > Environment Variables. Add all of these, then **redeploy** (Deployments > latest > Redeploy). Variables only apply to new deployments:
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_USER` (your login ID), `ADMIN_PASSWORD`
   - `ADMIN_SESSION_SECRET` (any random text, longer is better: `openssl rand -hex 32`)
5. Open `https://your-site.vercel.app/admin` and sign in.

## Dashboard
- Content: every text on the site, the logo, footer and WhatsApp number. Empty field = default text.
- Products: add, edit, hide or delete coffees.
- Messages: contact form submissions.

To change the admin ID or password, edit the Vercel variables and redeploy. This signs everyone out.

## API
Public: GET /api/products, GET /api/settings, POST /api/contact
Admin (cookie login required): /api/admin/session, content, products, messages, upload
