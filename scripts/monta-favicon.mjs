// ============================================================
// app/favicon.ico: LA FOGLIOLINA ALL'INDIRIZZO CLASSICO (25/12, Davide)
// I browser lo cercano da soli in /favicon.ico. Finché lì non c'era niente,
// l'iPhone continuava a mostrare in cronologia il vecchio triangolo di Vercel.
// Si ricava da app/icon.png. Uso: node scripts/monta-favicon.mjs
// (lo richiama anche monta-icone-pwa.mjs)
// ============================================================
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'

const misure = [16, 32, 48]
const foto = await Promise.all(misure.map(m => sharp('app/icon.png').resize(m, m, { kernel: 'lanczos3' }).ensureAlpha().png().toBuffer()))

const testa = Buffer.alloc(6 + 16 * misure.length)
testa.writeUInt16LE(1, 2)                 // tipo: icona
testa.writeUInt16LE(misure.length, 4)
let inizio = testa.length
misure.forEach((m, i) => {
  const r = 6 + 16 * i
  testa.writeUInt8(m, r)
  testa.writeUInt8(m, r + 1)
  testa.writeUInt16LE(1, r + 4)           // piani di colore
  testa.writeUInt16LE(32, r + 6)          // bit per punto
  testa.writeUInt32LE(foto[i].length, r + 8)
  testa.writeUInt32LE(inizio, r + 12)
  inizio += foto[i].length
})
writeFileSync('app/favicon.ico', Buffer.concat([testa, ...foto]))
console.log('app/favicon.ico', misure.join(' · '), inizio + ' byte')
