import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/formatters'

const PERIODOS = [
  { id: 'hoje', label: 'Hoje' },
  { id: 'mes', label: 'Este mês' },
  { id: 'ano', label: 'Este ano' },
  { id: 'custom', label: 'Personalizado' },
]

function formatMoney(value) {
  return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function Dashboard() {
  const { user } = useAuth()
  const [periodo, setPeriodo] = useState('mes')
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    const params = {}
    if (periodo === 'custom') {
      if (inicio) params.inicio = inicio
      if (fim) params.fim = fim
    } else {
      params.periodo = periodo
    }
    api.get('/relatorios/dashboard', { params })
      .then((r) => setData(r.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [periodo, inicio, fim])

  const handlePeriodoChange = (id) => {
    setPeriodo(id)
    if (id !== 'custom') {
      const hoje = new Date().toISOString().slice(0, 10)
      if (id === 'hoje') {
        setInicio(hoje)
        setFim(hoje)
      }
      if (id === 'mes') {
        setInicio(hoje.slice(0, 8) + '01')
        const y = parseInt(hoje.slice(0, 4), 10)
        const m = parseInt(hoje.slice(5, 7), 10)
        const last = new Date(y, m, 0)
        setFim(last.getFullYear() + '-' + String(last.getMonth() + 1).padStart(2, '0') + '-' + String(last.getDate()).padStart(2, '0'))
      }
      if (id === 'ano') {
        setInicio(hoje.slice(0, 4) + '-01-01')
        setFim(hoje.slice(0, 4) + '-12-31')
      }
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Dashboard</h1>
      <p className="text-gray-600 mb-6">Bem-vindo(a), {user?.nome}.</p>

      <div className="flex flex-wrap items-center gap-2 mb-6">
        {PERIODOS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handlePeriodoChange(p.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${periodo === p.id ? 'bg-teal-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            {p.label}
          </button>
        ))}
        {periodo === 'custom' && (
          <>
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
          </>
        )}
      </div>

      {loading ? (
        <p className="text-gray-500">Carregando...</p>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
              <p className="text-sm text-gray-500">Total geral</p>
              <p className="text-xl font-semibold text-gray-800">{formatMoney(data.total_geral)}</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
              <p className="text-sm text-gray-500">Recebido</p>
              <p className="text-xl font-semibold text-green-700">{formatMoney(data.recebido)}</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
              <p className="text-sm text-gray-500">Pendente</p>
              <p className="text-xl font-semibold text-amber-700">{formatMoney(data.pendente)}</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
              <p className="text-sm text-gray-500">Ticket médio</p>
              <p className="text-xl font-semibold text-gray-800">{formatMoney(data.ticket_medio)}</p>
            </div>
          </div>
          <p className="text-gray-400 text-sm">
            Período: {formatDate(data.inicio)} a {formatDate(data.fim)}
          </p>
        </>
      ) : (
        <p className="text-gray-500">Nenhum dado disponível para o período.</p>
      )}
    </div>
  )
}
