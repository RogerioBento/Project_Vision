import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/formatters'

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

export default function ModalFinalizarAtendimento({ atendimento, onClose, onSaved }) {
  const [diagnostico, setDiagnostico] = useState('')
  const [prescricao, setPrescricao] = useState('')
  const [observacoes_finais, setObservacoesFinais] = useState('')
  const [data_retorno_sugerida, setDataRetornoSugerida] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (data_retorno_sugerida) {
      const hoje = new Date().toISOString().slice(0, 10)
      if (data_retorno_sugerida <= hoje) {
        setError('A data de retorno deve ser superior à data atual.')
        return
      }
    }
    setLoading(true)
    try {
      await api.post(`/atendimentos/${atendimento.id}/finalizar`, {
        diagnostico,
        prescricao,
        observacoes_finais,
        data_retorno_sugerida: data_retorno_sugerida || null,
      })
      onSaved()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao finalizar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Finalizar atendimento</h2>
          <p className="text-sm text-gray-500 mt-1">{atendimento?.paciente_nome}</p>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-700 rounded-md text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Diagnóstico</label>
            <textarea value={diagnostico} onChange={(e) => setDiagnostico(e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prescrição</label>
            <textarea value={prescricao} onChange={(e) => setPrescricao(e.target.value)} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Observações finais</label>
            <textarea value={observacoes_finais} onChange={(e) => setObservacoesFinais(e.target.value)} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data retorno sugerida</label>
            <input type="date" value={data_retorno_sugerida} onChange={(e) => setDataRetornoSugerida(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700">Cancelar</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">Finalizar</button>
          </div>
        </form>
      </div>
    </div>
  )
}
