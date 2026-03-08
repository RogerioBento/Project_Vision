import { useState, useEffect } from 'react'
import api from '../services/api'

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

function formatMoney(value) {
  return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function downloadCsv(path, params = {}, filename) {
  const token = localStorage.getItem('token')
  api.get(path, { params, responseType: 'blob', headers: { Authorization: `Bearer ${token}` } })
    .then((res) => {
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.setAttribute('download', filename || 'relatorio.csv')
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    })
    .catch(() => alert('Erro ao gerar download.'))
}

export default function Relatorios() {
  const [ano, setAno] = useState(new Date().getFullYear())
  const [comparativo, setComparativo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')

  useEffect(() => {
    setLoading(true)
    api.get('/relatorios/comparativo', { params: { ano } })
      .then((r) => setComparativo(r.data.data))
      .catch(() => setComparativo(null))
      .finally(() => setLoading(false))
  }, [ano])

  const handleCsvPagamentos = () => {
    const i = inicio || new Date().toISOString().slice(0, 7) + '-01'
    const f = fim || new Date().toISOString().slice(0, 10)
    downloadCsv('/relatorios/csv/pagamentos', { inicio: i, fim: f }, `pagamentos_${i}_${f}.csv`)
  }

  const handleCsvFluxo = () => {
    const i = inicio || new Date().toISOString().slice(0, 7) + '-01'
    const f = fim || new Date().toISOString().slice(0, 10)
    downloadCsv('/relatorios/csv/fluxo-caixa', { inicio: i, fim: f }, `fluxo_caixa_${i}_${f}.csv`)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Relatórios</h1>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Comparativo mensal (recebido no ano)</h2>
        <div className="flex items-center gap-2 mb-4">
          <label className="text-sm text-gray-600">Ano:</label>
          <select
            value={ano}
            onChange={(e) => setAno(Number(e.target.value))}
            className="border border-gray-300 rounded px-3 py-2 text-sm"
          >
            {[ano - 2, ano - 1, ano, ano + 1].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        {loading ? (
          <p className="text-gray-500">Carregando...</p>
        ) : comparativo?.evolucao_mensal ? (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Mês</th>
                  <th className="px-4 py-2 text-right text-sm font-medium text-gray-700">Recebido</th>
                </tr>
              </thead>
              <tbody>
                {comparativo.evolucao_mensal.map((valor, i) => (
                  <tr key={i} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm text-gray-800">{MESES[i]}</td>
                    <td className="px-4 py-2 text-sm text-right text-gray-800">{formatMoney(valor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500">Nenhum dado para o ano selecionado.</p>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Exportar CSV</h2>
        <p className="text-sm text-gray-500 mb-2">Para Pagamentos e Fluxo de caixa, opcionalmente defina o período:</p>
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <input
            type="date"
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 text-sm"
          />
          <span className="text-gray-500">até</span>
          <input
            type="date"
            value={fim}
            onChange={(e) => setFim(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCsvPagamentos}
            className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700"
          >
            Pagamentos (período)
          </button>
          <button
            type="button"
            onClick={() => downloadCsv('/relatorios/csv/parcelas-pendentes', {}, 'parcelas_pendentes.csv')}
            className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700"
          >
            Parcelas pendentes
          </button>
          <button
            type="button"
            onClick={() => downloadCsv('/relatorios/csv/inadimplencia', {}, 'inadimplencia.csv')}
            className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700"
          >
            Inadimplência
          </button>
          <button
            type="button"
            onClick={handleCsvFluxo}
            className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700"
          >
            Fluxo de caixa (período)
          </button>
        </div>
      </section>
    </div>
  )
}
