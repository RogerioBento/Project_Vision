/**
 * Mapeia texto de procedimento para status de cor (legenda do print).
 * Se não houver registro no dente, considera Saudável (verde).
 */
function procedimentoToStatus(procedimento) {
  if (!procedimento) return 'SAUDAVEL'
  const p = String(procedimento).toLowerCase()
  if (p.includes('implante')) return 'IMPLANTE'
  if (p.includes('cárie') || p.includes('carie')) return 'CARIE'
  if (p.includes('extra') || p.includes('extraído')) return 'EXTRAIDO'
  if (p.includes('restaura')) return 'RESTAURACAO'
  if (p.includes('ausente')) return 'AUSENTE'
  if (p.includes('canal')) return 'CANAL'
  if (p.includes('fratura')) return 'FRATURA'
  if (p.includes('prótese') || p.includes('protese')) return 'PROTESE'
  return 'SAUDAVEL'
}

const STATUS_LEGENDA = [
  { id: 'SAUDAVEL', label: 'Saudável', color: 'bg-green-400', border: 'border-green-600' },
  { id: 'IMPLANTE', label: 'Implante', color: 'bg-teal-400', border: 'border-teal-600' },
  { id: 'CARIE', label: 'Cárie', color: 'bg-red-500', border: 'border-red-700' },
  { id: 'EXTRAIDO', label: 'Extraído', color: 'bg-gray-600', border: 'border-gray-800' },
  { id: 'RESTAURACAO', label: 'Restauração', color: 'bg-blue-400', border: 'border-blue-600' },
  { id: 'AUSENTE', label: 'Ausente', color: 'bg-gray-300', border: 'border-gray-500' },
  { id: 'CANAL', label: 'Canal', color: 'bg-purple-500', border: 'border-purple-700' },
  { id: 'FRATURA', label: 'Fratura', color: 'bg-red-800', border: 'border-red-900' },
  { id: 'PROTESE', label: 'Prótese', color: 'bg-orange-400', border: 'border-orange-600' },
]

const COR_POR_STATUS = Object.fromEntries(STATUS_LEGENDA.map((s) => [s.id, s.color]))

// FDI: superior direito 18-11, superior esquerdo 21-28, inferior direito 48-41, inferior esquerdo 31-38
const ARCADA_SUPERIOR_DIR = [18, 17, 16, 15, 14, 13, 12, 11]
const ARCADA_SUPERIOR_ESQ = [21, 22, 23, 24, 25, 26, 27, 28]
const ARCADA_INFERIOR_DIR = [48, 47, 46, 45, 44, 43, 42, 41]
const ARCADA_INFERIOR_ESQ = [31, 32, 33, 34, 35, 36, 37, 38]

function Dente({ numero, status, onClick }) {
  const cor = COR_POR_STATUS[status] || 'bg-gray-200'
  return (
    <button
      type="button"
      onClick={() => onClick(numero)}
      className={`w-8 h-10 rounded border-2 ${cor} border-gray-700 flex items-end justify-center pb-0.5 text-[10px] font-bold text-gray-800 hover:ring-2 hover:ring-offset-1 hover:ring-gray-600 transition-all`}
      title={`Dente ${numero}`}
    >
      {numero}
    </button>
  )
}

export default function OdontogramaVisual({ registros = [], onDenteClick, className = '' }) {
  const byDente = {}
  registros.forEach((r) => {
    const key = r.face ? `${r.dente}-${r.face}` : String(r.dente)
    if (!byDente[r.dente]) byDente[r.dente] = []
    byDente[r.dente].push(r)
  })

  const getStatus = (denteNum) => {
    const list = byDente[denteNum] || []
    if (list.length === 0) return 'SAUDAVEL'
    const p = list.map((r) => r.procedimento).join(' ')
    return procedimentoToStatus(p)
  }

  return (
    <div className={className}>
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 flex items-start gap-2">
        <span className="text-blue-600 text-lg">ℹ</span>
        <p className="text-sm text-blue-800">
          Clique em qualquer dente para registrar procedimentos, visualizar histórico ou editar informações. A cor do dente indica seu status atual.
        </p>
      </div>

      <div className="mb-4">
        <p className="text-sm font-medium text-gray-700 mb-2">Legenda de Status</p>
        <div className="flex flex-wrap gap-2">
          {STATUS_LEGENDA.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1 text-xs">
              <span className={`w-3 h-3 rounded border ${s.color} ${s.border}`} />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <p className="text-xs font-medium text-gray-500 mb-1">Arcada Superior</p>
          <div className="flex justify-center gap-0.5">
            <div className="flex gap-0.5">
              {ARCADA_SUPERIOR_DIR.map((n) => (
                <Dente key={n} numero={n} status={getStatus(n)} onClick={onDenteClick} />
              ))}
            </div>
            <div className="w-1 bg-red-500 rounded self-stretch mx-0.5" title="Linha média" />
            <div className="flex gap-0.5">
              {ARCADA_SUPERIOR_ESQ.map((n) => (
                <Dente key={n} numero={n} status={getStatus(n)} onClick={onDenteClick} />
              ))}
            </div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1 px-1">
            <span>Lado Direito</span>
            <span>Lado Esquerdo</span>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-gray-500 mb-1">Arcada Inferior</p>
          <div className="flex justify-center gap-0.5">
            <div className="flex gap-0.5">
              {ARCADA_INFERIOR_DIR.map((n) => (
                <Dente key={n} numero={n} status={getStatus(n)} onClick={onDenteClick} />
              ))}
            </div>
            <div className="w-1 bg-red-500 rounded self-stretch mx-0.5" />
            <div className="flex gap-0.5">
              {ARCADA_INFERIOR_ESQ.map((n) => (
                <Dente key={n} numero={n} status={getStatus(n)} onClick={onDenteClick} />
              ))}
            </div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1 px-1">
            <span>Lado Direito</span>
            <span>Lado Esquerdo</span>
          </div>
        </div>
      </div>
    </div>
  )
}
