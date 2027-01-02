# Tez Tabrik — organic launch kit

## Product promise
Create a personal greeting in seconds, send it through Telegram, and let the recipient create and share their own card. No account or app installation is required.

## Built-in growth loop
1. Sender creates a greeting and shares its personal link.
2. Recipient opens the greeting.
3. After opening, the recipient sees two clear actions: create their own greeting or share Tez Tabrik with friends.
4. Platform shares use the native share sheet where available and Telegram share as a fallback.
5. GA4 event `platform_share` records the sharing method when a real Measurement ID is configured.

## Launch checklist
- [ ] Confirm the production Cloudflare Pages URL and latest successful deployment.
- [ ] Test a new greeting link in Telegram; confirm personalized title/description and preview image.
- [ ] Test Android Chrome: create card, copy link, share to Telegram, download PNG, create GIF.
- [ ] Test recipient flow: open card, create another card, share the platform.
- [ ] Configure a real GA4 Measurement ID in `analytics-config.js`; verify `greeting_link_created`, `card_opened`, `platform_share`, and `share` in Realtime/DebugView.
- [ ] Publish the launch posts below only after the production URL works.
- [ ] Review analytics after 7 days before spending money on advertising.

## Ready-to-publish Telegram launch post (Uzbek)
🎉 **Yaqinlaringizga oddiy xabar emas, chiroyli tabrik yuboring!**

Tez Tabrik orqali:
✨ Ism yozib, tabrikni shaxsiylashtiring  
🎨 Chiroyli dizayn tanlang  
🌍 10 tilda ko‘ring  
📩 Telegram orqali havola yuboring  
🖼 Rasm yoki GIF sifatida ham ulashing  

Eng yoqimli tomoni — tabrikni olgan inson o‘zi ham bir zumda tabrik yaratishi mumkin.

👉 [SAYT MANZILI]

Bepul. Ro‘yxatdan o‘tish shart emas.

## Short share message
Sizga chiroyli tabrik tayyorlash uchun qulay bepul sayt topdim 🎉  
Ism yozasiz, dizayn tanlaysiz va Telegram orqali yuborasiz: [SAYT MANZILI]

## Short video / Reel storyboard (15 seconds)
- 0–3 sec: show a plain chat message; caption: “Oddiy tabrikdan charchadingizmi?”
- 3–7 sec: record creating a greeting card and typing a recipient name.
- 7–11 sec: show the Telegram share action and the personalized card opening.
- 11–15 sec: show recipient's “Men ham tabrik yarataman” action; end card: “Bepul sinab ko‘ring — [SAYT MANZILI]”.

## Distribution sequence
1. Founder’s Telegram status and personal channel.
2. Ask 5–10 trusted contacts to create one real greeting and share it with one recipient each; do not use mass unsolicited messages.
3. Publish a short screen-recorded demo on Instagram Reels, YouTube Shorts, and TikTok.
4. Share in relevant communities only where self-promotion is allowed; follow each group’s rules.
5. After the first week, publish one real example (with permission) and improve the product based on actual user feedback.

## Measurement
Track:
- `greeting_link_created`: greeting link generated.
- `card_opened`: recipient opened the card.
- `platform_share`: recipient shared the platform.
- `share`: sender shared a card; inspect `method` parameter.
- `gif_created` and `image_download`: richer sharing formats.

Useful growth indicators:
- Share rate = platform_share users / card_opened users.
- Card creation rate = greeting_link_created users / landing users.
- Recipient activation = card_opened users / greeting_link_created users.

Do not call the product “viral” until analytics demonstrate sustained organic sharing. Avoid purchased traffic, spam, fake engagement, and unsolicited bulk messages.
