# DevCcreations website starter

This is a responsive digital art storefront starter. It includes gallery, search/category filters, WhatsApp order links, optional PayPal.Me payment link, and a browser-local demo editor.

## Important current limitation
The editor in this starter saves products only in the browser's local storage. It is **not** a secure shared admin panel and newly entered products do not appear to all visitors. For your requested full live upload workflow, connect a backend.

## Free hosting/backend path (recommended)
- Static hosting: GitHub Pages (free for public repositories) or Netlify free tier.
- Backend: Supabase free tier (database + Storage).
- Domain: a custom `devccreations.com` domain is generally paid; free hosting gives a provider subdomain, not your own domain.
- Payments: PayPal.Me is a simple link-based payment route, but check account availability, transaction fees and India account limitations. PayPal payment link does not automatically confirm an order in this starter.
- WhatsApp: orders open a WhatsApp chat prefilled with the design name and price. Set the number in config.js.

## Setup
1. Edit `config.js` and put your WhatsApp number (country code included, digits only) and your PayPal.Me URL.
2. Upload the folder's files to a public GitHub repository.
3. Enable GitHub Pages from repository Settings > Pages (deploy from main branch/root). The resulting URL is the public site link.
4. To achieve actual admin upload/live syncing, create a Supabase project and configure a products table and Storage bucket. Then add Supabase JS client and implement authenticated admin CRUD and storage upload. Never put Supabase service-role secret in client-side code. Use anon/publishable key only with Row Level Security policies.
5. Once public, submit the site URL in Google Search Console and verify ownership. Google indexing is not instant and is not guaranteed; use descriptive product titles, metadata and sitemap.

## Supabase schema starter
Table `products` columns:
- id uuid primary key default gen_random_uuid()
- title text not null
- category text not null
- price text not null
- description text
- image_url text not null
- paypal_url text
- created_at timestamptz default now()

Storage bucket `designs` can be public for display images. Configure RLS: public visitors can SELECT published products; authenticated admin user can INSERT/UPDATE/DELETE. Use authenticated admin sign-in. Do not use service-role key in browser.

This is a starter template, not a deployed live website. No hosting account, Supabase account, WhatsApp number, or PayPal link was supplied, so it cannot be published to a public URL from this environment.
