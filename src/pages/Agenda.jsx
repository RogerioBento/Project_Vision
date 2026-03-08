import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/formatters'

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

export default function Agenda() {
  const { user } = useAuth()
  const isAdmin = user?.cargo === 'ADMIN'
  const [ano, setAno] = useState(new Date().getFullYear())
  const [mes, setMes] = useState(new Date().getMonth() + 1)
  const [dentistaId, setDentistaId] = useState('')
  const [dentistas, setDentistas] = useState([])
  const [eventos, setEventos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isAdmin) {
      api.get('/usuarios/dentistas').then((r) => setDentistas(r.data.data || [])).catch(() => setDentistas([]))
    }
  }, [isAdmin])

  useEffect(() => {
    setLoading(true)
    const params = { mes, ano }
    if (dentistaId && isAdmin) params.dentista_id = dentistaId
    api.get('/agenda', { params }).then((r) => {
      setEventos(r.data.data || [])
    }).catch(() => setEventos([])).finally(() => setLoading(false))
  }, [mes, ano, dentistaId, isAdmin])

  const eventosPorDia = {}
  eventos.forEach((e) => {
    const d = e.data_hora_inicio?.slice(0, 10)
    if (!eventosPorDia[d]) eventosPorDia[d] = []
    eventosPorDia[d].push(e)
  })

  const diasNoMes = new Date(ano, mes, 0).getDate()
  const primeiroDia = new Date(ano, mes - 1, 1).getDay()
  const dias = []
  for (let i = 0; i < primeiroDia; i++) dias.push(null)
  for (let d = 1; d <= diasNoMes; d++) {
    const data = `${ano}-${String(mes).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    dias.push({ dia: d, data, eventos: eventosPorDia[data] || [] })
  }

  const prev = () => {
    if (mes === 1) { setMes(12); setAno((a) => a - 1) } else setMes((m) => m - 1)
  }
  const next = () => {
    if (mes === 12) { setMes(1); setAno((a) => a + 1) } else setMes((m) => m + 1)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Agenda</h1>

      <div className="flex flex-wrap gap-4 items-center mb-4">
        <div className="flex items-center gap-2">
          <button type="button" onClick={prev} className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50">←</button>
          <span className="font-medium min-w-[180px]">{MESES[mes - 1]} {ano}</span>
          <button type="button" onClick={next} className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50">→</button>
        </div>
        {isAdmin && (
          <select value={dentistaId} onChange={(e) => setDentistaId(e.target.value)} className="px-3 py-1.5 border border-gray-300 rounded-md text-sm">
            <option value="">Todos os dentistas</option>
            {dentistas.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
          </select>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Carregando...</div>
        ) : (
          <div className="p-4">
            <div className="grid grid-cols-7 gap-1 text-center text-sm text-gray-500 font-medium mb-2">
              {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {dias.map((cell, i) => (
                <div key={i} className="min-h-[80px] border border-gray-100 rounded p-1 bg-gray-50/50">
                  {cell ? (
                    <>
                      <div className="text-sm font-medium text-gray-700">{cell.dia}</div>
                      <div className="mt-1 space-y-0.5">
                        {cell.eventos.slice(0, 3).map((e) => (
                          <div key={e.id} className="text-xs bg-blue-100 text-blue-800 rounded px-1 py-0.5 truncate" title={`${e.paciente_nome} - ${e.data_hora_inicio?.slice(11, 16)}`}>
                            {e.data_hora_inicio?.slice(11, 16)} {e.paciente_nome}
                          </div>
                        ))}
                        {cell.eventos.length > 3 && <div className="text-xs text-gray-500">+{cell.eventos.length - 3}</div>}
                      </div>
                    </>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <p className="text-gray-500 text-sm mt-4">Para criar agendamentos, use o botão &quot;Novo atendimento&quot; na página Atendimentos e marque data/hora desejada. Os agendamentos aparecem aqui.</p>
    </div>
  )
}
