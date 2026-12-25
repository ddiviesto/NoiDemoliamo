// La foto profilo di WhatsApp (25/12): quadrata a tutto fondo, perché WhatsApp
// la ritaglia tonda da sola; la scritta è al 90% per stare comoda nel cerchio.
// Uso: node scripts/monta-foto-whatsapp.mjs <strato-1024.png> → docs/foto-whatsapp.png
import sharp from 'sharp'
import { fondoIcona } from './fondo-icona.mjs'

const strato = process.argv[2]
if (!strato) { console.error('Manca il file dello strato'); process.exit(1) }
const S = 1024, L = Math.round(S * 0.9)
const lettere = await sharp(strato).resize(L, L, { kernel: 'lanczos3' }).png().toBuffer()
await sharp(fondoIcona(S)).composite([{ input: lettere, gravity: 'centre' }]).removeAlpha().png().toFile('docs/foto-whatsapp.png')
