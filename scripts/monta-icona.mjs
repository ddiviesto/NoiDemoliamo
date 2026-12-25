// ============================================================
// MONTA L'ICONA A3 (05/10): prende lo strato delle lettere (PNG trasparente
// da 1024 disegnato nel browser con le Outfit vere, docs/mockup/icona-a3.html),
// ci mette sotto il blu del sito e gli angoli tondi, e scrive:
//   public/icona-blu.png (1024) · app/apple-icon.png (180)
// Subito dopo va lanciato monta-icone-pwa.mjs, che fa linguetta e manifesto.
// Uso: node scripts/monta-icona.mjs <strato-1024.png>
// ============================================================
import sharp from 'sharp'
import { fondoIcona } from './fondo-icona.mjs'

const strato = process.argv[2]
if (!strato) { console.error('Manca il file dello strato'); process.exit(1) }
const S = 1024, r = Math.round(S * 0.22)

// Il fondo: il blu del sito (gli angoli tondi li taglia la maschera qui sotto)
const fondo = fondoIcona(S)

// La maschera degli angoli tondi vale anche per le lettere (che stanno al centro, ma per sicurezza)
const maschera = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><rect width="${S}" height="${S}" rx="${r}" ry="${r}" fill="#fff"/></svg>`)

const grande = await sharp(fondo).composite([{ input: strato }]).png().toBuffer()
const conAngoli = await sharp(grande).composite([{ input: maschera, blend: 'dest-in' }]).png().toBuffer()

await sharp(conAngoli).toFile('public/icona-blu.png')
await sharp(conAngoli).resize(180, 180, { kernel: 'lanczos3' }).png().toFile('app/apple-icon.png')
for (const f of ['public/icona-blu.png', 'app/apple-icon.png']) {
  const m = await sharp(f).metadata(); console.log(f, m.width + 'x' + m.height, m.hasAlpha ? 'alpha' : '')
}
