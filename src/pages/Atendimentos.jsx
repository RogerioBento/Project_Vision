import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { formatDate } from '../utils/formatters'
import ModalFinalizarAtendimento from '../components/ModalFinalizarAtendimento'
import ModalNovoAtendimento from '../components/ModalNovoAtendimento'

const STATUS_LIST = ['AGUARDANDO', 'EM_ATENDIMENTO', 'FINALIZADO', 'CANCELADO']
const STATUS_LABELS = {
  AGUARDANDO: 'Aguardando',
  EM_ATENDIMENTO: 'Em atendimento',
  FINALIZADO: 'Finalizado',
  CANCELADO: 'Cancelado',
}
const STATUS_COLORS = {
  AGUARDANDO: 'bg-yellow-100 text-yellow-800',
  EM_ATENDIMENTO: 'bg-blue-100 text-blue-800',
  FINALIZADO: 'bg-green-100 text-green-800',
  CANCELADO: 'bg-gray-100 text-gray-800',
}

export default function Atendimentos() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.cargo === 'ADMIN'
  const canEdit = user?.cargo === 'ADMIN' || user?.cargo === 'DENTISTA'

  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [dentistaFilter, setDentistaFilter] = useState('')
  const [dataFilter, setDataFilter] = useState('')
  const [dentistas, setDentistas] = useState([])
  const [loading, setLoading] = useState(true)
  const [finalizarAtendimento, setFinalizarAtendimento] = useState(null)
  const [showNovo, setShowNovo] = useState(false)

  const load = () => {
    setLoading(true)
    const params = { page }
    if (statusFilter) params.status = statusFilter
    if (dentistaFilter && isAdmin) params.dentista_id = dentistaFilter
    if (dataFilter) params.data = dataFilter
    api.get('/atendimentos', { params }).then((r) => {
      setItems(r.data.data?.items ?? [])
      setTotal(r.data.data?.total ?? 0)
    }).catch(() => {
      setItems([])
      setTotal(0)
    }).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [page, statusFilter, dentistaFilter, dataFilter])

  useEffect(() => {
    if (isAdmin) {
      api.get('/usuarios/dentistas').then((r) => setDentistas(r.data.data || [])).catch(() => setDentistas([]))
    }
  }, [isAdmin])

  const handleStatus = async (id, status) => {
    try {
      await api.patch(`/atendimentos/${id}/status`, { status })
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao atualizar status.')
    }
  }

  const formatDateTime = (dt) => {
    if (!dt) return '—'
    const d = dt.slice(0, 10)
    const t = dt.slice(11, 16)
    return `${formatDate(d)} ${t}`
  }

  const perPage = 20
  const totalPages = Math.max(1, Math.ceil(total / perPage))

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Atendimentos</h1>

      {(canEdit || user?.cargo === 'RECEPCIONISTA') && (
        <div className="mb-4">
          <button type="button" onClick={() => setShowNovo(true)} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Novo atendimento</button>
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-4 items-center">
        {STATUS_LIST.map((s) => (
          <button key={s} type="button" onClick={() => setStatusFilter(statusFilter === s ? '' : s)} className={`px-3 py-1.5 rounded-full text-sm font-medium ${statusFilter === s ? STATUS_COLORS[s] : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{STATUS_LABELS[s]}</button>
        ))}
        {isAdmin && (
          <select value={dentistaFilter} onChange={(e) => setDentistaFilter(e.target.value)} className="px-3 py-1.5 border border-gray-300 rounded-md text-sm">
            <option value="">Todos os dentistas</option>
            {dentistas.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
          </select>
        )}
        <input type="date" value={dataFilter} onChange={(e) => setDataFilter(e.target.value)} className="px-3 py-1.5 border border-gray-300 rounded-md text-sm" />
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Carregando...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Nenhum atendimento encontrado.</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 text-left text-sm text-gray-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">Data/Hora</th>
                    <th className="px-4 py-3 font-medium">Paciente</th>
                    <th className="px-4 py-3 font-medium">Dentista</th>
                    <th className="px-4 py-3 font-medium">Tipo</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    {canEdit && <th className="px-4 py-3 font-medium w-48">Ações</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {items.map((a) => (
                    <tr key={a.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 text-gray-600 text-sm">{formatDateTime(a.data_hora_inicio)}</td>
                      <td className="px-4 py-3 font-medium text-gray-800">{a.paciente_nome}</td>
                      <td className="px-4 py-3 text-gray-600">{a.dentista_nome}</td>
                      <td className="px-4 py-3 text-gray-600">{a.tipo_atendimento}</td>
                      <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[a.status_atendimento] || 'bg-gray-100'}`}>{STATUS_LABELS[a.status_atendimento]}</span></td>
                      {canEdit && (
                        <td className="px-4 py-3 flex flex-wrap gap-1">
                          <button type="button" onClick={() => navigate('/odontograma', { state: { pacienteId: a.paciente_id, pacienteNome: a.paciente_nome } })} className="text-teal-600 hover:underline text-sm">Odontograma</button>
                          {a.status_atendimento === 'AGUARDANDO' && <button type="button" onClick={() => handleStatus(a.id, 'EM_ATENDIMENTO')} className="text-blue-600 hover:underline text-sm">Iniciar</button>}
                          {a.status_atendimento === 'EM_ATENDIMENTO' && <button type="button" onClick={() => setFinalizarAtendimento(a)} className="text-green-600 hover:underline text-sm">Finalizar</button>}
                          {a.status_atendimento === 'FINALIZADO' && <button type="button" onClick={() => navigate('/pagamentos', { state: { pacienteId: a.paciente_id, atendimentoId: a.id } })} className="text-amber-600 hover:underline text-sm">Cobrar</button>}
                          {a.status_atendimento !== 'CANCELADO' && a.status_atendimento !== 'FINALIZADO' && <button type="button" onClick={() => handleStatus(a.id, 'CANCELADO')} className="text-red-600 hover:underline text-sm">Cancelar</button>}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="px-4 py-2 border-t flex justify-between items-center text-sm text-gray-600">
                <span>{total} registro(s)</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-2 py-1 rounded border disabled:opacity-50">Anterior</button>
                  <span>Página {page} de {totalPages}</span>
                  <button type="button" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-2 py-1 rounded border disabled:opacity-50">Próxima</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {finalizarAtendimento && <ModalFinalizarAtendimento atendimento={finalizarAtendimento} onClose={() => setFinalizarAtendimento(null)} onSaved={load} />}
      {showNovo && <ModalNovoAtendimento onClose={() => setShowNovo(false)} onSaved={load} />}
    </div>
  )
}
