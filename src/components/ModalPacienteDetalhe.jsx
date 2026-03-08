import { useState, useEffect } from 'react'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'
import { formatCPF, formatPhone, formatDate } from '../utils/formatters'
import ModalPacienteForm from './ModalPacienteForm'
import OdontogramaVisual from './OdontogramaVisual'

const TABS = [
  { id: 'info', label: 'Informações', icon: '👤' },
  { id: 'odontograma', label: 'Odontograma', icon: '🦷' },
  { id: 'pagamentos', label: '$ Pagamentos', icon: '$' },
]

export default function ModalPacienteDetalhe({ pacienteId, onClose, onEdit, canEdit }) {
  const navigate = useNavigate()
  const [paciente, setPaciente] = useState(null)
  const [tab, setTab] = useState('info')
  const [odontograma, setOdontograma] = useState([])
  const [pagamentos, setPagamentos] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    if (!pacienteId) return
    api.get(`/pacientes/${pacienteId}`).then((r) => {
      setPaciente(r.data.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [pacienteId])

  useEffect(() => {
    if (!pacienteId) return
    if (tab === 'odontograma') {
      api.get(`/pacientes/${pacienteId}/odontograma`).then((r) => setOdontograma(r.data.data || [])).catch(() => setOdontograma([]))
    } else if (tab === 'pagamentos') {
      api.get(`/pacientes/${pacienteId}/pagamentos`).then((r) => setPagamentos(r.data.data || [])).catch(() => setPagamentos([]))
    }
  }, [pacienteId, tab])

  const handleSaved = () => {
    api.get(`/pacientes/${pacienteId}`).then((r) => setPaciente(r.data.data))
    setShowForm(false)
    onEdit?.()
  }

  if (loading || !paciente) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">Carregando...</div>
      </div>
    )
  }

  if (showForm) {
    return <ModalPacienteForm paciente={paciente} onClose={() => setShowForm(false)} onSaved={handleSaved} />
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">{paciente.nome}</h2>
          <div className="flex gap-2">
            {canEdit && <button type="button" onClick={() => setShowForm(true)} className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700">Editar</button>}
            <button type="button" onClick={onClose} className="px-3 py-1.5 border border-gray-300 rounded-md text-sm">Fechar</button>
          </div>
        </div>
        <div className="border-b flex gap-1 px-4">
          {TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${tab === t.id ? 'border-teal-600 text-teal-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>{t.icon && <span className="mr-1">{t.icon}</span>}{t.label}</button>
          ))}
        </div>
        <div className="p-4 overflow-y-auto flex-1">
          {tab === 'info' && (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Nome</span><div className="font-medium">{paciente.nome}</div></div>
              <div><span className="text-gray-500">Idade</span><div className="font-medium">{paciente.idade != null ? `${paciente.idade} anos` : '—'}</div></div>
              <div><span className="text-gray-500">Data nasc.</span><div className="font-medium">{formatDate(paciente.data_nascimento)}</div></div>
              <div><span className="text-gray-500">CPF</span><div className="font-medium">{paciente.cpf ? formatCPF(paciente.cpf) : '—'}</div></div>
              <div><span className="text-gray-500">Telefone</span><div className="font-medium">{paciente.telefone ? formatPhone(paciente.telefone) : '—'}</div></div>
              <div><span className="text-gray-500">E-mail</span><div className="font-medium">{paciente.email || '—'}</div></div>
              <div className="col-span-2"><span className="text-gray-500">Endereço</span><div className="font-medium">{paciente.endereco || '—'}</div></div>
              <div><span className="text-gray-500">Dentista resp.</span><div className="font-medium">{paciente.dentista_responsavel_nome || '—'}</div></div>
              <div><span className="text-gray-500">Declara IR</span><div className="font-medium">{paciente.declara_ir ? 'Sim' : 'Não'}</div></div>
              {paciente.observacoes && <div className="col-span-2"><span className="text-gray-500">Observações</span><div className="font-medium">{paciente.observacoes}</div></div>}
            </div>
          )}
          {tab === 'odontograma' && (
            <div>
              <div className="mb-3 flex justify-end">
                <button type="button" onClick={() => { onClose(); navigate('/odontograma', { state: { pacienteId, pacienteNome: paciente?.nome } }) }} className="px-3 py-1.5 text-sm bg-teal-600 text-white rounded-md hover:bg-teal-700">Abrir odontograma completo</button>
              </div>
              <OdontogramaVisual registros={odontograma} onDenteClick={(dente) => { onClose(); navigate('/odontograma', { state: { pacienteId, pacienteNome: paciente?.nome } }) }} />
            </div>
          )}
          {tab === 'pagamentos' && (
            <div>
              {pagamentos.length === 0 ? <p className="text-gray-500">Nenhum pagamento registrado.</p> : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500 border-b">
                      <th className="pb-2">Data</th>
                      <th className="pb-2">Valor</th>
                      <th className="pb-2">Método</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagamentos.map((pg) => (
                      <tr key={pg.id} className="border-b border-gray-100">
                        <td className="py-2">{formatDate(pg.data_lancamento?.slice(0, 10))}</td>
                        <td className="py-2">R$ {Number(pg.valor_total).toFixed(2).replace('.', ',')}</td>
                        <td className="py-2">{pg.metodo_pagamento}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
