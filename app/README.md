# Global Services Consult website + admin dashboard

React + Vite site for globalservicesconsult.com, with a secure admin dashboard at
`/admin` where staff can post and update **opportunities** and **blog posts**
without touching code. Content is stored in [Supabase](https://supabase.com)
(Postgres database, login and image storage).

| Area | URL | Who |
|---|---|---|
| Public site | `/`, `/opportunities`, `/opportunities/<slug>`, `/resources`, `/resources/<slug>` | Everyone |
| Admin dashboard | `/admin` | Admin accounts only |

If Supabase is not configured, the public site still works and shows the
built-in sample content from `src/data/`. The dashboard then explains that it
is not connected.

---

## One-time setup (about 15 minutes)

### 1. Create the Supabase project

1. Sign up at supabase.com and create a new project. Choose a region close to
   your visitors, and save the database password somewhere safe.
2. Open **SQL Editor → New query**, paste all of
   [`supabase/migrations/20261215000000_admin_cms.sql`](supabase/migrations/20261215000000_admin_cms.sql)
   and click **Run**. This creates the tables, the security rules and the
   `media` image bucket. It is safe to run again.
3. (Optional) Run [`supabase/seed.sql`](supabase/seed.sql) the same way to load
   the opportunities and articles the site shows today, so nothing disappears
   when you switch over. Note: those sample deadlines are in 2025, so you will
   probably want to update or unpublish them.

### 2. Lock down sign-ups and create the admin account(s)

1. **Authentication → Sign In / Providers → Email**: turn **off**
   "Allow new users to sign up". Admin accounts are created by you only.
   (Even if someone did sign up, the database rules give them no access.)
2. **Authentication → Users → Add user → Create new user**: enter the admin's
   email and a strong password (12+ characters), and tick **Auto Confirm User**.
3. Copy the new user's **UID**, then in the **SQL Editor** run:

   ```sql
   insert into public.admins (user_id) values ('PASTE-THE-UID-HERE');
   ```

   Only accounts listed in `public.admins` can manage content. Admin access
   can only be granted from the Supabase dashboard, never from the website.

To remove someone's access: `delete from public.admins where user_id = '...';`
(or delete the user under Authentication → Users).

### 3. Allow password-reset emails to return to the site

**Authentication → URL Configuration**:

- **Site URL**: `https://www.globalservicesconsult.com`
- **Redirect URLs**: add `https://www.globalservicesconsult.com/admin/update-password`
  (and `http://localhost:3000/admin/update-password` for local testing).

Supabase's built-in email sender is limited to a few emails per hour. For
reliable password-reset emails, set up custom SMTP under
**Authentication → Emails → SMTP Settings**.

### 4. Connect the website

In Supabase, open **Project Settings → API Keys** (or the **Connect** button)
and copy the **Project URL** and the **publishable** key (older projects call
it the `anon` key).

- **This site**: the values are stored in [`.env.production`](.env.production)
  and are used by every production build, so no Vercel settings are needed.
  Variables set in Vercel (Settings → Environment Variables) override this file.
- **Locally**: `cp .env.example .env` and fill them in.

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
```

> **Never** use the `service_role` / secret key here. Every `VITE_` variable is
> visible in the browser. The publishable key is designed to be public: the
> database rules below are what protect your content.

The Vercel project's **Root Directory** must be `app` (where `vercel.json`
lives), so that page links such as `/about` or `/admin` work when opened directly.

---

## Using the dashboard

Go to `https://www.globalservicesconsult.com/admin` and sign in.

- **Dashboard**: counts of published and draft items, and recently edited items.
- **Opportunities / Blog posts**: search, filter by status, edit, preview,
  publish or unpublish, and delete (with confirmation).
- **Editor**: the URL slug is generated from the title. **Save draft** keeps an
  item hidden. **Publish** makes it live immediately. **Preview** opens the real
  page, which only admins can see while the item is a draft.
- **Full details / Article** fields use a visual editor, similar to the
  WordPress classic editor. The toolbar has paragraph and Heading 1–6 styles,
  bold, italic, underline, strikethrough, text colour, bulleted and numbered
  lists (with indent/outdent for sub-points), quotes, alignment, links (with an
  "open in a new tab" option), image upload, a horizontal line, clear
  formatting, and undo/redo. The usual shortcuts work (Ctrl+B, Ctrl+I, Ctrl+U,
  Ctrl+Z). Text pasted from Word or Google Docs keeps its formatting. The
  **HTML** tab shows the source for small fixes.
- **Feature on homepage**: the homepage shows up to 3 featured opportunities,
  newest first. If none are featured, it shows the newest ones.
- Images: JPG, PNG, WebP or GIF, up to 5 MB.

---

## Security model

Security is enforced by the database, not by the browser code, so it holds
even against someone calling the API directly:

- **Row Level Security** on every table:
  - Visitors (anonymous) can only read items whose status is `published`.
  - Signed-in users can only read drafts, or create, edit or delete anything,
    if their user id is in `public.admins`.
  - Nobody can add rows to `public.admins` through the API.
- **Storage**: anyone can view images. Only admins can upload or delete them,
  only in the `media` bucket. Images only, up to 5 MB. SVG is blocked because
  it can carry scripts.
- **Database checks** reject malformed slugs, unknown opportunity types, and
  links that are not `http(s)://` (so `javascript:` links cannot be stored).
  Audit columns (`created_by`, `updated_by`, `created_at`, `published_at`) are
  set by a trigger and cannot be faked.
- **Safe rendering**: editor content is stored as HTML and cleaned with
  DOMPurify before it is shown on the site. Only formatting tags are kept;
  scripts, event handlers, iframes and forms are removed; links must be
  `http(s)`, `mailto:`, `tel:` or site-relative; images must be `https`; and
  inline styles are reduced to text colour and alignment. New-tab links get
  `rel="noopener noreferrer"`.
- **Sessions**: login, rate limiting and token refresh are handled by Supabase
  Auth. Error messages never reveal whether an email has an account. Admins
  are signed out automatically after 60 minutes of inactivity.
- **Headers** (`vercel.json`): `/admin` is `noindex`, cannot be framed
  (clickjacking), and is not cached. `robots.txt` also excludes `/admin`.

Recommended extras: enable **leaked password protection** and **MFA** in
Supabase Auth settings, and keep the number of admin accounts small.

---

## Development

```bash
npm install
cp .env.example .env   # fill in the Supabase values
npm run dev            # http://localhost:3000
npm run build
```

Code map:

- `src/admin/`: the dashboard (lazy-loaded, so visitors never download it).
  - `auth.tsx`, `auth-context.ts`: session and admin check, route guard, idle sign-out.
  - `api.ts`: all database and storage calls.
  - `pages/`: login, password reset, dashboard, lists and editors.
- `src/lib/content.ts`: public read queries (published content only), with a
  fallback to `src/data/` when Supabase is not configured.
- `src/pages/OpportunityDetail.tsx`, `src/pages/BlogPost.tsx`: public detail pages.
- `supabase/migrations/`: database schema and security rules.
- `supabase/seed.sql`: starter content.
