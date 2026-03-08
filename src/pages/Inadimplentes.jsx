import { useState, useEffect } from 'react'
import api from '../services/api'
import { formatCPF, formatPhone } from '../utils/formatters'

export default function Inadimplentes() {
  const [items, setItems] = useState([])
  const [totalInadimplentes, setTotalInadimplentes] = useState(0)
  const [totalValor, setTotalValor] = useState(0)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    const params = {}
    if (search.trim()) params.search = search.trim()
    api.get('/inadimplentes', { params }).then((r) => {
      const d = r.data.data || {}
      setItems(d.items ?? [])
      setTotalInadimplentes(d.total_inadimplentes ?? 0)
      setTotalValor(d.total_valor_atraso ?? 0)
    }).catch(() => {
      setItems([])
      setTotalInadimplentes(0)
      setTotalValor(0)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [search])

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Inadimplentes</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <p className="text-sm text-gray-500">Total inadimplentes</p>
          <p className="text-2xl font-semibold text-gray-800">{totalInadimplentes}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <p className="text-sm text-gray-500">Total em atraso (R$)</p>
          <p className="text-2xl font-semibold text-red-600">R$ {Number(totalValor).toFixed(2).replace('.', ',')}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <p className="text-sm text-gray-500">Parcelas vencidas</p>
          <p className="text-2xl font-semibold text-gray-800">{items.length}</p>
        </div>
      </div>

      <div className="mb-4">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nome ou CPF" className="max-w-md px-3 py-2 border border-gray-300 rounded-md" />
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        {loading ? <div className="p-8 text-center text-gray-500">Carregando...</div> : items.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Nenhum inadimplente no período.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 text-left text-sm text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Paciente</th>
                <th className="px-4 py-3 font-medium">Telefone</th>
                <th className="px-4 py-3 font-medium">CPF</th>
                <th className="px-4 py-3 font-medium">Valor</th>
                <th className="px-4 py-3 font-medium">Vencimento</th>
                <th className="px-4 py-3 font-medium">Dias atraso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((row) => (
                <tr key={`${row.pagamento_id}-${row.numero_parcela}`} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-medium">{row.paciente_nome}</td>
                  <td className="px-4 py-3">{row.telefone ? formatPhone(row.telefone) : '—'}</td>
                  <td className="px-4 py-3">{row.cpf ? formatCPF(row.cpf) : '—'}</td>
                  <td className="px-4 py-3 text-red-600">R$ {Number(row.valor).toFixed(2).replace('.', ',')}</td>
                  <td className="px-4 py-3">{row.data_vencimento}</td>
                  <td className="px-4 py-3">{row.dias_atraso} dias</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
