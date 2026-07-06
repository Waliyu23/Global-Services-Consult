# GSC Frontend + WordPress Integration

This React app now fetches `Opportunities` and `Resources` content from WordPress (`https://globalservicesconsult.com`) using the WordPress REST API.

If WordPress is unreachable, the frontend automatically falls back to local static data so pages still render.

## Run Locally

```bash
npm install
cp .env.example .env
npm run dev
```

## Environment Variables

Use `.env` to point the frontend to your WordPress backend:

```bash
VITE_WORDPRESS_URL=https://globalservicesconsult.com
VITE_WORDPRESS_API_BASE_URL=https://globalservicesconsult.com/wp-json/wp/v2
VITE_WP_OPPORTUNITIES_POST_TYPE=opportunities
VITE_WP_RESOURCES_POST_TYPE=posts
```

Notes:
- If your opportunities custom post type slug is `opportunity`, set `VITE_WP_OPPORTUNITIES_POST_TYPE=opportunity`.
- If resources are a custom post type, set `VITE_WP_RESOURCES_POST_TYPE=resources`.

## Required WordPress Plugins

Install these in WordPress admin (`Plugins -> Add New`):

1. `Custom Post Type UI`  
Purpose: create/manage custom post types without code.

2. `Advanced Custom Fields (ACF)`  
Purpose: add structured fields for opportunities.
Note: ACF already supports REST API integration in modern versions, so an extra "ACF to REST" plugin is usually not required.

## WordPress Setup

1. Create custom post type for opportunities:
- Post type slug: `opportunities` (or `opportunity`, but match `.env`).
- Enable `Show in REST API`.
- Publish a few opportunity entries.

2. Resources content:
- You can use normal blog posts (`posts`) or create a `resources` post type.
- If using a custom type, enable `Show in REST API`.

3. Add ACF fields to Opportunities:
- `type` (Text or Select)
- `organization` (Text)
- `deadline` (Text or Date)
- `external_url` (URL)
- Ensure the field group is visible to REST.

4. Confirm endpoints in browser:
- `https://globalservicesconsult.com/wp-json/wp/v2/opportunities?_embed=1`
- `https://globalservicesconsult.com/wp-json/wp/v2/posts?_embed=1`

If one returns `404`, update `.env` endpoint slugs accordingly.

5. If frontend and WordPress are on different domains:
- Configure CORS on your web server (Nginx/Apache/Cloudflare) to allow your frontend origin to call `/wp-json/*`.

## What The Frontend Now Does

- `Opportunities` page:
  - Fetches live opportunities from WordPress.
  - Builds category filters dynamically from fetched data.
  - Keeps search and pagination.

- `Resources` page:
  - Fetches live resources/articles from WordPress.
  - Uses newest article as featured article.
  - Builds category filters dynamically.

- `Home` page:
  - Shows latest 3 opportunities from WordPress.
