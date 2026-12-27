# Tez Tabrik — Cloudflare Pages build

## Included
- Responsive greeting-card creator
- Automatic browser-language detection: Uzbek, Russian, English, Turkish, Arabic, Chinese, Spanish, French, German, Hindi
- Manual language switch with local preference
- Built-in greeting templates are localized into the recipient’s language; custom messages remain in the sender’s original language while the interface follows the recipient’s browser / saved language preference
- RTL layout for Arabic
- Shareable URL payload (base64url encoded; no database required)
- Cloudflare Pages middleware that personalizes Open Graph / Telegram preview title and description
- Telegram Web App SDK detection and safe initialization
- Telegram share flow, PNG export, clipboard fallback
- Animated greeting GIF generation in the visitor's browser; GIF encoder and worker are served locally, so GIFs are not stored on the server

## Deploy to Cloudflare Pages
1. Upload this folder to a GitHub repository (keep `functions/` at the repository root).
2. In Cloudflare Dashboard, open Workers & Pages → Create → Pages → Connect to Git.
3. Select the repository.
4. Framework preset: None. Build command: leave empty. Build output directory: `.`
5. Deploy. Cloudflare Pages Functions are deployed automatically from `functions/`.
6. Test the `*.pages.dev` URL, including a shared URL with `?card=...`.

## Animated GIFs
The visitor can create and share an animated GIF directly in the browser. Frames are rendered locally at a reduced resolution to limit memory use; no greeting GIF is uploaded or stored by the Worker. The GIF encoder is gif.js 0.2.0 (MIT); see `GIF-LICENSE.txt`.

## Telegram preview
The Pages middleware reads the `card` query parameter and changes Open Graph title/description for Telegram's crawler. Telegram caches previews; use a fresh card URL when testing changes. The preview image is currently the shared `/og-card.png` brand image. Built-in greeting templates are localized for the recipient; custom-written messages remain in the sender’s original language. Interface labels follow the recipient’s language.

## Telegram Mini App activation (requires a bot)
1. Create a bot with `@BotFather` and choose a username.
2. In BotFather, configure a Web App / Mini App and set its URL to the deployed HTTPS site.
3. Add the bot username / Mini App short name to a future launch button using `https://t.me/<bot_username>/<app_short_name>?startapp=...`.
4. Keep the bot token private. It must never be placed in this static frontend.

The frontend already detects `window.Telegram.WebApp`, calls `ready()` and `expand()`, and uses Telegram haptic feedback when available. A working bot launch URL still requires the real bot details.

## Analytics
A Google Analytics 4 property and Measurement ID are not yet available. In `index.html`, set `GA_ID` to the real `G-XXXXXXXXXX` ID to enable the base GA4 tag. Add event tracking only after the property is created and the privacy notice is published.

## Important limitations
- Card contents are encoded, not encrypted. Anyone who receives the link can decode its content. Do not put sensitive information in greeting text.
- Cloudflare middleware provides personalized title and description. The social preview image is currently a generic brand image; dynamic per-card image rendering can be added as a later enhancement.
- No server-side database, user accounts, bot token, or AdSense code is included.
