/* Cloudflare Pages middleware: absolute social metadata + personalized Telegram/Open Graph card preview. */
export async function onRequest(context) {
  const response = await context.next();
  const url = new URL(context.request.url);
  if (!response.headers.get('content-type')?.includes('text/html')) return response;

  const escape = value => String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  let title = 'Tez Tabrik — sizga maxsus tabrik bor!';
  let description = 'Chiroyli tabrikni oching yoki o‘zingiz ham yarating.';
  const imageUrl = new URL('/og-card.png', url.origin).href;
  const encoded = url.searchParams.get('card');

  if (encoded && /^[A-Za-z0-9_-]{1,3000}$/.test(encoded)) {
    try {
      // The browser uses a leading "d" for deflate-compressed card payloads.
      // Decode both compressed and legacy uncompressed links for Telegram previews.
      const compressed = encoded.startsWith('d');
      let b64 = (compressed ? encoded.slice(1) : encoded).replace(/-/g, '+').replace(/_/g, '/');
      b64 += '='.repeat((4 - b64.length % 4) % 4);
      const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      let bytes = raw;
      if (compressed) {
        if (typeof DecompressionStream !== 'function') throw new Error('Deflate decoding unavailable');
        const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'));
        const reader = stream.getReader();
        const chunks = [];
        let total = 0;
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          total += value.byteLength;
          // Card JSON is tiny; cap decompressed data to avoid oversized payloads.
          if (total > 16384) {
            await reader.cancel();
            throw new Error('Card payload too large');
          }
          chunks.push(value);
        }
        bytes = new Uint8Array(total);
        let offset = 0;
        for (const chunk of chunks) {
          bytes.set(chunk, offset);
          offset += chunk.byteLength;
        }
      }
      const card = JSON.parse(new TextDecoder().decode(bytes));
      if (card && card.v === 1 && Number.isInteger(card.t) && card.t >= 0 && card.t <= 2) {
        const names = {
          uz: ['Yangi yil', 'Tug‘ilgan kun', 'Juma'],
          ru: ['Новый год', 'День рождения', 'Пятница'],
          en: ['New Year', 'Birthday', 'Friday'],
          tr: ['Yeni yıl', 'Doğum günü', 'Cuma'],
          ar: ['رأس السنة', 'عيد الميلاد', 'الجمعة'],
          zh: ['新年', '生日', '星期五'],
          es: ['Año nuevo', 'Cumpleaños', 'Viernes'],
          fr: ['Nouvel an', 'Anniversaire', 'Vendredi'],
          de: ['Neujahr', 'Geburtstag', 'Freitag'],
          hi: ['नया साल', 'जन्मदिन', 'शुक्रवार']
        };
        const lang = Object.hasOwn(names, card.l) ? card.l : 'uz';
        const to = String(card.to || '').replace(/[<>"'&]/g, '').slice(0, 36);
        const titleByLang = {
          uz: to ? `${to} — sizga maxsus tabrik!` : `Sizga maxsus ${names[lang][card.t]} tabrigi bor!`,
          ru: to ? `${to} — для вас поздравление!` : `Для вас поздравление: ${names[lang][card.t]}!`,
          en: to ? `${to} — a greeting for you!` : `A special ${names[lang][card.t]} greeting for you!`,
          tr: to ? `${to} — size özel kutlama!` : `Size özel ${names[lang][card.t]} kutlaması!`,
          ar: to ? `${to} — تهنئة خاصة لك!` : `تهنئة ${names[lang][card.t]} خاصة لك!`,
          zh: to ? `${to}，有一份祝福送给你！` : `送给你的${names[lang][card.t]}祝福！`,
          es: to ? `${to} — ¡tienes una felicitación!` : `¡Una felicitación de ${names[lang][card.t]} para ti!`,
          fr: to ? `${to} — vous avez reçu une carte !` : `Une carte ${names[lang][card.t]} pour vous !`,
          de: to ? `${to} — du hast einen Gruß erhalten!` : `Ein ${names[lang][card.t]}-Gruß für dich!`,
          hi: to ? `${to} — आपके लिए शुभकामना!` : `${names[lang][card.t]} की शुभकामना आपके लिए!`
        };
        const descriptions = {
          uz: 'Siz uchun mehr bilan tayyorlangan tabrik. Ochish uchun bosing!',
          ru: 'Поздравление, подготовленное специально для вас. Нажмите, чтобы открыть!',
          en: 'A greeting made especially for you. Tap to open!',
          tr: 'Sizin için özel hazırlanan kutlama. Açmak için dokunun!',
          ar: 'تهنئة أُعدّت خصيصاً لك. اضغط لفتحها!',
          zh: '专门为你准备的祝福。点击打开！',
          es: 'Una felicitación preparada especialmente para ti. ¡Pulsa para abrirla!',
          fr: 'Une carte préparée spécialement pour vous. Cliquez pour l’ouvrir !',
          de: 'Ein Gruß nur für dich. Tippe, um ihn zu öffnen!',
          hi: 'आपके लिए खास शुभकामना। खोलने के लिए टैप करें!'
        };
        title = titleByLang[lang];
        description = descriptions[lang];
      }
    } catch {
      // Invalid or malformed card data: serve the normal site metadata.
    }
  }

  const html = await response.text();
  const updated = html
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escape(title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escape(description)}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${escape(imageUrl)}">`)
    .replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${escape(title)}">`)
    .replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${escape(description)}">`)
    .replace(/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${escape(imageUrl)}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`);

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.set('Cache-Control', 'public, max-age=0, s-maxage=60');
  return new Response(updated, { status: response.status, statusText: response.statusText, headers });
}
