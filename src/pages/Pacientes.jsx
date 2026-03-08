import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatCPF, formatPhone, formatDate } from '../utils/formatters'
import ModalPacienteForm from '../components/ModalPacienteForm'
import ModalPacienteDetalhe from '../components/ModalPacienteDetalhe'

export default function Pacientes() {
  const { user } = useAuth()
  const canEdit = user?.cargo === 'ADMIN' || user?.cargo === 'DENTISTA'

  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [detailId, setDetailId] = useState(null)

  const load = (searchOverride) => {
    setLoading(true)
    const s = searchOverride !== undefined ? searchOverride : search.trim()
    const params = { page, search: s }
    api.get('/pacientes', { params }).then((r) => {
      setItems(r.data.data?.items ?? [])
      setTotal(r.data.data?.total ?? 0)
    }).catch(() => {
      setItems([])
      setTotal(0)
    }).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [page])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    load()
  }

  const perPage = 20
  const totalPages = Math.max(1, Math.ceil(total / perPage))

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Pacientes</h1>
        {canEdit && (
          <button type="button" onClick={() => setShowForm(true)} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
            Novo paciente
          </button>
        )}
      </div>

      <form onSubmit={handleSearch} className="mb-4 flex gap-2">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filtrar por nome ou CPF" className="flex-1 max-w-md px-3 py-2 border border-gray-300 rounded-md" />
        <button type="submit" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">Filtrar</button>
        {search.trim() && <button type="button" onClick={() => { setSearch(''); setPage(1); setTimeout(() => load(''), 0) }} className="px-4 py-2 text-gray-500 hover:text-gray-700 text-sm">Limpar</button>}
      </form>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Carregando...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Nenhum paciente encontrado.</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 text-left text-sm text-gray-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">Nome</th>
                    <th className="px-4 py-3 font-medium">Idade</th>
                    <th className="px-4 py-3 font-medium">CPF</th>
                    <th className="px-4 py-3 font-medium">Telefone</th>
                    <th className="px-4 py-3 font-medium">Data nasc.</th>
                    <th className="px-4 py-3 w-24">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {items.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 font-medium text-gray-800">{p.nome}</td>
                      <td className="px-4 py-3 text-gray-600">{p.idade != null ? `${p.idade} anos` : '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{p.cpf ? formatCPF(p.cpf) : '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{p.telefone ? formatPhone(p.telefone) : '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{formatDate(p.data_nascimento)}</td>
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => setDetailId(p.id)} className="text-blue-600 hover:underline text-sm">Ver</button>
                      </td>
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

      {showForm && <ModalPacienteForm onClose={() => setShowForm(false)} onSaved={load} />}
      {detailId && <ModalPacienteDetalhe pacienteId={detailId} onClose={() => setDetailId(null)} onEdit={load} canEdit={canEdit} />}
    </div>
  )
}
