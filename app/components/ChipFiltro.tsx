// La pillola dei filtri rapidi ("Tutte · Chiuse" sotto le tessere del flusso):
// quella scelta è blu piena, le altre bianche col bordo grigio.
// ⭐ 20/11: un pezzo solo per le liste di admin, valutazioni e demolitore
// (prima era copiata in ognuna) e per la scelta in cima alla "Proposta".
// La misura del testo la dà chi la contiene (di solito `text-xs`).
export default function ChipFiltro({ attivo, onClick, children }: { attivo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={`px-3 py-1.5 rounded-full font-medium transition-all ${attivo ? 'bg-blue-600 text-white' : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'}`}>
      {children}
    </button>
  )
}
