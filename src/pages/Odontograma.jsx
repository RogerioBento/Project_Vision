import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useLocation } from 'react-router-dom'
import OdontogramaVisual from '../components/OdontogramaVisual'

const DENTES_FDI = [18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28,38,37,36,35,34,33,32,31,41,42,43,44,45,46,47,48]
const FACES = ['V','L','M','D','O']

export default function Odontograma() {
  const { user } = useAuth()
  const location = useLocation()
  const canEdit = user?.cargo === 'ADMIN' || user?.cargo === 'DENTISTA'

  const [searchPaciente, setSearchPaciente] = useState(location.state?.pacienteNome || '')
  const [pacientes, setPacientes] = useState([])
  const [pacienteSelecionado, setPacienteSelecionado] = useState(location.state?.pacienteId ? { id: location.state.pacienteId, nome: location.state.pacienteNome || '' } : null)
  const [itens, setItens] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState({ dente: '', face: '', procedimento: '', observacoes: '' })

  useEffect(() => {
    if (location.state?.pacienteId && !pacienteSelecionado?.id) {
      setPacienteSelecionado({ id: location.state.pacienteId, nome: location.state.pacienteNome || '' })
      setSearchPaciente(location.state.pacienteNome || '')
    }
  }, [location.state])

  useEffect(() => {
    if (!searchPaciente.trim()) {
      setPacientes([])
      return
    }
    const t = setTimeout(() => {
      api.get('/pacientes', { params: { search: searchPaciente.trim(), page: 1 } }).then((r) => setPacientes(r.data.data?.items || [])).catch(() => setPacientes([]))
    }, 300)
    return () => clearTimeout(t)
  }, [searchPaciente])

  useEffect(() => {
    if (!pacienteSelecionado) {
      setItens([])
      return
    }
    setLoading(true)
    api.get(`/odontograma/${pacienteSelecionado.id}`).then((r) => setItens(r.data.data || [])).catch(() => setItens([])).finally(() => setLoading(false))
  }, [pacienteSelecionado])

  const handleSelectPaciente = (p) => {
    setPacienteSelecionado(p)
    setSearchPaciente(p.nome)
    setPacientes([])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!pacienteSelecionado || !form.dente) return
    try {
      if (editItem) {
        await api.put(`/odontograma/registro/${editItem.id}`, form)
      } else {
        await api.post('/odontograma', { paciente_id: pacienteSelecionado.id, ...form })
      }
      setShowForm(false)
      setEditItem(null)
      setForm({ dente: '', face: '', procedimento: '', observacoes: '' })
      api.get(`/odontograma/${pacienteSelecionado.id}`).then((r) => setItens(r.data.data || []))
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao salvar.')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Excluir este registro?')) return
    try {
      await api.delete(`/odontograma/registro/${id}`)
      api.get(`/odontograma/${pacienteSelecionado.id}`).then((r) => setItens(r.data.data || []))
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao excluir.')
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Odontograma</h1>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">Buscar paciente (nome ou CPF)</label>
        <input type="text" value={searchPaciente} onChange={(e) => setSearchPaciente(e.target.value)} placeholder="Digite o nome ou CPF" className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-md" />
        {pacientes.length > 0 && (
          <ul className="mt-1 max-w-md border border-gray-200 rounded-md bg-white shadow-lg max-h-48 overflow-auto">
            {pacientes.map((p) => (
              <li key={p.id}><button type="button" onClick={() => handleSelectPaciente(p)} className="w-full text-left px-3 py-2 hover:bg-gray-100">{p.nome}</button></li>
            ))}
          </ul>
        )}
      </div>

      {pacienteSelecionado && (
        <>
          <p className="text-gray-600 mb-4">Paciente: <strong>{pacienteSelecionado.nome}</strong></p>
          {canEdit && (
            <button type="button" onClick={() => { setEditItem(null); setForm({ dente: '', face: '', procedimento: '', observacoes: '' }); setShowForm(true) }} className="mb-4 px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">Novo registro (dente/face)</button>
          )}

          <div className="mb-8">
            <OdontogramaVisual registros={itens} onDenteClick={(dente) => { setForm((f) => ({ ...f, dente: String(dente) })); setShowForm(true) }} />
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
            {loading ? <div className="p-8 text-center text-gray-500">Carregando...</div> : itens.length === 0 ? (
              <p className="p-4 text-sm text-gray-500">Nenhum registro de procedimento. {canEdit && 'Clique em um dente no odontograma para adicionar.'}</p>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 text-left text-sm text-gray-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">Dente (FDI)</th>
                    <th className="px-4 py-3 font-medium">Face</th>
                    <th className="px-4 py-3 font-medium">Procedimento</th>
                    <th className="px-4 py-3 font-medium">Observações</th>
                    {canEdit && <th className="px-4 py-3 w-24">Ações</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {itens.map((o) => (
                    <tr key={o.id}>
                      <td className="px-4 py-3 font-medium">{o.dente}</td>
                      <td className="px-4 py-3">{o.face || '—'}</td>
                      <td className="px-4 py-3">{o.procedimento || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{o.observacoes || '—'}</td>
                      {canEdit && (
                        <td className="px-4 py-3">
                          <button type="button" onClick={() => { setEditItem(o); setForm({ dente: o.dente, face: o.face || '', procedimento: o.procedimento || '', observacoes: o.observacoes || '' }); setShowForm(true) }} className="text-teal-600 hover:underline text-sm mr-2">Editar</button>
                          <button type="button" onClick={() => handleDelete(o.id)} className="text-red-600 hover:underline text-sm">Excluir</button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {showForm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowForm(false)}>
              <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-lg font-semibold mb-4">{editItem ? 'Editar registro' : 'Novo registro'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Dente (FDI) *</label>
                    <select value={form.dente} onChange={(e) => setForm((p) => ({ ...p, dente: e.target.value }))} required className="w-full px-3 py-2 border border-gray-300 rounded-md">
                      <option value="">Selecione</option>
                      {DENTES_FDI.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Face</label>
                    <select value={form.face} onChange={(e) => setForm((p) => ({ ...p, face: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-md">
                      <option value="">—</option>
                      {FACES.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Procedimento</label>
                    <input value={form.procedimento} onChange={(e) => setForm((p) => ({ ...p, procedimento: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
                    <textarea value={form.observacoes} onChange={(e) => setForm((p) => ({ ...p, observacoes: e.target.value }))} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-300 rounded-md">Cancelar</button>
                    <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">Salvar</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
