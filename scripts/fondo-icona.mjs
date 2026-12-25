// Il fondo dell'icona, in un posto solo (25/12, mockup icona-sfondo C, Davide):
// il blu del sito, dall'alto in basso. Lo usano monta-icona.mjs e monta-icone-pwa.mjs.
export const fondoIcona = (S) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">
  <defs><linearGradient id="blu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient></defs>
  <rect width="${S}" height="${S}" fill="url(#blu)"/>
</svg>`)
