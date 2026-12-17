# DevCreations website

## Included
- Responsive public gallery with search and category filters
- Supabase-powered public product listing
- Admin login using Supabase Auth
- Admin add, edit, publish/unpublish and delete designs
- Image upload to the public `designs` Storage bucket
- WhatsApp order links when a number is configured
- Optional PayPal.Me link setting (can be added in a future checkout step)
- Basic SEO metadata

## Before publishing
1. Open `config.js`.
2. Replace `PASTE_YOUR_SUPABASE_PUBLISHABLE_KEY_HERE` with the Supabase **publishable** key from Project Settings > API Keys.
   - Do NOT use a `service_role` or secret key in the website.
3. Add your WhatsApp number in international format without `+`, spaces or hyphens, e.g. `919876543210`.
4. Save all files.

## Deploy to GitHub Pages
1. Extract this ZIP on your computer.
2. Open your GitHub repository `devccreations`.
3. Upload/replace `index.html`, `style.css`, `app.js`, `config.js`, and this README in the repository root.
4. Commit changes to the `main` branch.
5. Open the GitHub Pages website and refresh.

## Supabase setup already completed
The SQL policies and public `designs` bucket you created earlier are used by this website. The admin account email is `devcreations1990@gmail.com`.
Use the password you set when creating that Supabase Auth user. Do not share it with anyone.

## Notes
- The website is static and can be hosted on GitHub Pages.
- Public product images are intentionally accessible because the Storage bucket is public. Upload/delete permissions are controlled by your Supabase RLS policies.
- Google indexing is not guaranteed. After publishing, add the website to Google Search Console and request indexing.
- PayPal.Me is not yet a complete automated checkout: add/confirm your PayPal link and decide how order totals should be handled before enabling customer payments.
