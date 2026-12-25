// ============================================================
// LE MARCHE SUGGERITE nel passo "Informazioni sul veicolo"
// ⭐ 25/12 (scelto da Davide sul mockup "spunti-modulo", punto 8): mentre il
// cliente scrive compaiono le marche che iniziano così. Si può SEMPRE
// scrivere una marca che non è in elenco: è un aiuto, non un obbligo.
// Mezzo senza elenco (es. "altro") = nessun aiuto, si scrive e basta.
// ============================================================

import { TipoMezzo } from '../types/pratica'

const MARCHE: Partial<Record<TipoMezzo, string[]>> = {
  autovettura: ['Abarth', 'Alfa Romeo', 'Audi', 'Autobianchi', 'BMW', 'BYD', 'Cadillac', 'Chevrolet', 'Chrysler', 'Citroën', 'Cupra', 'Dacia', 'Daewoo', 'Daihatsu', 'Dodge', 'DR', 'DS', 'Ferrari', 'Fiat', 'Ford', 'Great Wall', 'Honda', 'Hummer', 'Hyundai', 'Infiniti', 'Innocenti', 'Isuzu', 'Jaguar', 'Jeep', 'Kia', 'Lada', 'Lancia', 'Land Rover', 'Lexus', 'Lotus', 'Mahindra', 'Maserati', 'Mazda', 'Mercedes-Benz', 'MG', 'Mini', 'Mitsubishi', 'Nissan', 'Opel', 'Peugeot', 'Porsche', 'Renault', 'Rover', 'Saab', 'Seat', 'Skoda', 'Smart', 'SsangYong', 'Subaru', 'Suzuki', 'Tata', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo'],
  minicar: ['Aixam', 'Bellier', 'Casalini', 'Chatenet', 'Citroën', 'Fiat', 'Grecav', 'JDM', 'Ligier', 'Microcar', 'Piaggio', 'Renault', 'Tazzari'],
  motoveicolo: ['Aprilia', 'Benelli', 'Beta', 'BMW', 'Cagiva', 'Ducati', 'Garelli', 'Gilera', 'Harley-Davidson', 'Honda', 'Husqvarna', 'Hyosung', 'Kawasaki', 'Keeway', 'KTM', 'Kymco', 'Lambretta', 'Laverda', 'Malaguti', 'Moto Guzzi', 'Moto Morini', 'MV Agusta', 'Peugeot', 'Piaggio', 'Royal Enfield', 'Suzuki', 'SYM', 'Triumph', 'Vespa', 'Yamaha'],
  ciclomotore: ['Aprilia', 'Atala', 'Benelli', 'Beta', 'Derbi', 'Fantic', 'Garelli', 'Gilera', 'Honda', 'Italjet', 'Keeway', 'Kymco', 'Malaguti', 'MBK', 'Peugeot', 'Piaggio', 'Rieju', 'Suzuki', 'SYM', 'Vespa', 'Yamaha'],
  furgone: ['Citroën', 'Dacia', 'Daihatsu', 'DFSK', 'Fiat', 'Ford', 'Hyundai', 'Isuzu', 'Iveco', 'Mazda', 'Mercedes-Benz', 'Mitsubishi', 'Nissan', 'Opel', 'Peugeot', 'Piaggio', 'Renault', 'Toyota', 'Volkswagen'],
  camion: ['Astra', 'DAF', 'Fiat', 'Isuzu', 'Iveco', 'MAN', 'Mercedes-Benz', 'Mitsubishi Fuso', 'Nissan', 'OM', 'Renault', 'Scania', 'Volvo'],
  pullman: ['BredaMenarini', 'Fiat', 'Irisbus', 'Iveco', 'King Long', 'MAN', 'Mercedes-Benz', 'Neoplan', 'Otokar', 'Scania', 'Setra', 'Solaris', 'Temsa', 'Van Hool', 'VDL', 'Volvo'],
}

// "Citroën" si trova anche scrivendo "citroen", "Mercedes-Benz" anche con lo spazio
function semplice(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s-]+/g, ' ').trim()
}

/** Le marche che iniziano così (al massimo quattro). */
export function suggerisciMarche(tipo: TipoMezzo | null, scritto: string): string[] {
  const q = semplice(scritto)
  if (!q || !tipo) return []
  return (MARCHE[tipo] ?? []).filter(m => semplice(m).startsWith(q) && m !== scritto).slice(0, 4)
}

/** "fiat" → "Fiat": in ufficio la stessa marca arriva scritta sempre uguale. */
export function marcaOrdinata(tipo: TipoMezzo | null, scritto: string): string {
  const q = semplice(scritto)
  return (tipo && MARCHE[tipo]?.find(m => semplice(m) === q)) || scritto.trim()
}
