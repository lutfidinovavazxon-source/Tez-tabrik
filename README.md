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

## Analytics and event tracking

A Google Analytics 4 property and Measurement ID are not yet available. Set `window.TEZ_TABRIK_GA_ID` in `analytics-config.js` to the real web-stream ID (`G-XXXXXXXXXX`) to enable GA4. Keep it empty until the real ID is available; the event helper then stays inactive and no Analytics requests are sent. This file is intentionally public configuration, not a place for secrets.

Implemented event hooks (event names and parameters avoid names, greeting text, or other personal content):
- `greeting_type_selected` — New Year / birthday / Friday theme selection, `greeting_type`, `language`
- `share` — Telegram, copy-link, or image sharing, `method`, `content_type`, `item_id`
- `image_download` — PNG download, `greeting_type`
- `gif_created` — GIF creation, `bytes`
- `language_changed` — manual language switch, `language`
- `card_opened` — recipient opens the greeting, `greeting_type`, `language`
- `greeting_link_created` — a shareable greeting URL is generated, `greeting_type`, `language`

After creating a GA4 property and web stream, set the Measurement ID, publish the updated privacy policy, deploy, and verify events in GA4 Realtime / DebugView. Google recommends its standardized `share` event for sharing behavior; custom event parameters can be reviewed in GA4 and registered as custom dimensions when needed. See https://support.google.com/analytics/answer/9267735 and https://developers.google.com/analytics/devguides/collection/ga4/event-parameters.

## Important limitations
- Card contents are encoded, not encrypted. Anyone who receives the link can decode its content. Do not put sensitive information in greeting text.
- Cloudflare middleware provides personalized title and description. The social preview image is currently a generic brand image; dynamic per-card image rendering can be added as a later enhancement.
- No server-side database, user accounts, bot token, or AdSense code is included.


## Release verification checklist (2026-12-30)

Repository-side static checks were performed against the current main-branch files:
- Responsive layout includes viewport configuration, a mobile breakpoint, and reduced-motion handling.
- The browser encoder and decoder use the same deflate format and the d prefix for compressed card links; the Pages middleware recognizes compressed and legacy uncompressed payloads.
- The GIF action uses the local /gif.worker.js asset; both gif.js and the worker file exist in the repository.
- The PNG download action should emit one image_download analytics event (a duplicate call was removed in commit ee74baa).
- Privacy, About, Terms, and Contact pages are present.

This is a source-code audit, not a live deployment, mobile-device, or Telegram crawler test. To confirm deployment: open Cloudflare Dashboard → Workers & Pages → the deployed project → Settings → Builds (if Git integration is enabled), then check the latest build status and commit. Cloudflare documents Git push-triggered builds and deployment status at https://developers.cloudflare.com/workers/ci-cd/builds/ and https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/.

Live release smoke tests still required:
1. Open the production URL on Android and switch between all three greeting types and ten UI languages.
2. Create a card with a recipient name and custom text, copy its link, open it in a private/incognito browser, and verify the incoming-card cover and final card content.
3. Paste a fresh card URL into a Telegram chat draft and verify its title/description preview. Telegram may cache previews; test with a newly generated URL.
4. Generate a GIF, verify it downloads/opens, and try Android's share sheet / Telegram share.
5. In Cloudflare build logs, confirm the middleware was included and the latest commit deployed.
6. When a real GA4 Measurement ID is available, enable it, deploy, and verify the listed events in GA4 Realtime or DebugView. GA4 remains disabled until then.


## Cloudflare Pages deploy fix (2026-12-30)
This repo must be deployed as Cloudflare Pages, not as a standalone Worker. In Cloudflare Dashboard → Workers & Pages → Pages → Connect to Git, choose `lutfidinovavazxon-source/Tez-tabrik`, production branch `main`, Framework preset `None`, repository root, Build command `exit 0`, and Build output directory `.`. Then Save and Deploy. Open the generated `*.pages.dev` URL; `workers.dev` is not the Pages URL. Confirm Deployments status is Success and `index.html` is at the output root. If Git integration fails, inspect the deployment Build log and ensure the Cloudflare Workers & Pages GitHub App is installed/authorized for this repo. This README change alone does not deploy to Cloudflare; live deployment requires access to the Cloudflare account.