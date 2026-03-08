import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const TIPOS = ['CONSULTA', 'URGENCIA', 'RETORNO', 'MANUTENCAO', 'CHECKUP', 'AVALIACAO']

export default function ModalNovoAtendimento({ onClose, onSaved }) {
  const { user } = useAuth()
  const isAdmin = user?.cargo === 'ADMIN'
  const [pacientes, setPacientes] = useState([])
  const [dentistas, setDentistas] = useState([])
  const [form, setForm] = useState({
    paciente_id: '',
    dentista_id: user?.cargo === 'DENTISTA' ? user.id : '',
    data_hora_inicio: '',
    tipo_atendimento: 'CONSULTA',
    motivo_consulta: '',
    is_agendado: true,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/pacientes', { params: { page: 1 } }).then((r) => setPacientes(r.data.data?.items ?? [])).catch(() => setPacientes([]))
    if (isAdmin) api.get('/usuarios/dentistas').then((r) => setDentistas(r.data.data || [])).catch(() => setDentistas([]))
  }, [isAdmin])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = { ...form }
      if (payload.data_hora_inicio && payload.data_hora_inicio.length === 10) payload.data_hora_inicio += ' 08:00:00'
      await api.post('/atendimentos', payload)
      onSaved()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao criar atendimento.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b"><h2 className="text-xl font-semibold text-gray-800">Novo atendimento</h2></div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-700 rounded-md text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Paciente *</label>
            <select name="paciente_id" value={form.paciente_id} onChange={(e) => setForm((p) => ({ ...p, paciente_id: e.target.value }))} required className="w-full px-3 py-2 border border-gray-300 rounded-md">
              <option value="">Selecione</option>
              {pacientes.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </div>
          {isAdmin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Dentista *</label>
              <select name="dentista_id" value={form.dentista_id} onChange={(e) => setForm((p) => ({ ...p, dentista_id: e.target.value }))} required className="w-full px-3 py-2 border border-gray-300 rounded-md">
                <option value="">Selecione</option>
                {dentistas.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data/hora *</label>
            <input type="datetime-local" value={form.data_hora_inicio} onChange={(e) => setForm((p) => ({ ...p, data_hora_inicio: e.target.value }))} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
            <select name="tipo_atendimento" value={form.tipo_atendimento} onChange={(e) => setForm((p) => ({ ...p, tipo_atendimento: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-md">
              {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Motivo</label>
            <textarea name="motivo_consulta" value={form.motivo_consulta} onChange={(e) => setForm((p) => ({ ...p, motivo_consulta: e.target.value }))} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700">Cancelar</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">Criar</button>
          </div>
        </form>
      </div>
    </div>
  )
}
