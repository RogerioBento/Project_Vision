import { useState, useEffect } from 'react'
import api from '../services/api'
import { formatCPF, formatPhone, formatDate, isValidCPF } from '../utils/formatters'

export default function ModalPacienteForm({ paciente, onClose, onSaved }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dentistas, setDentistas] = useState([])
  const [pacientes, setPacientes] = useState([])
  const [form, setForm] = useState({
    nome: '',
    data_nascimento: '',
    cpf: '',
    telefone: '',
    email: '',
    endereco: '',
    observacoes: '',
    declara_ir: false,
    cpf_pagante: '',
    nome_pagante: '',
    dentista_responsavel_id: '',
    pai_id: '',
    mae_id: '',
    conjuge_id: '',
  })

  const isEdit = !!paciente

  useEffect(() => {
    Promise.all([
      api.get('/pacientes?page=1&per_page=1000').then((r) => r.data.data?.items || []),
      api.get('/usuarios/dentistas').then((r) => r.data.data || []).catch(() => []),
    ]).then(([pacientesList, dentistasList]) => {
      setPacientes(pacientesList)
      setDentistas(Array.isArray(dentistasList) ? dentistasList : [])
    })
  }, [])

  useEffect(() => {
    if (paciente) {
      setForm({
        nome: paciente.nome || '',
        data_nascimento: paciente.data_nascimento ? paciente.data_nascimento.slice(0, 10) : '',
        cpf: paciente.cpf ? formatCPF(paciente.cpf) : '',
        telefone: paciente.telefone ? formatPhone(paciente.telefone) : '',
        email: paciente.email || '',
        endereco: paciente.endereco || '',
        observacoes: paciente.observacoes || '',
        declara_ir: !!paciente.declara_ir,
        cpf_pagante: paciente.cpf_pagante ? formatCPF(paciente.cpf_pagante) : '',
        nome_pagante: paciente.nome_pagante || '',
        dentista_responsavel_id: paciente.dentista_responsavel_id || '',
        pai_id: paciente.pai_id || '',
        mae_id: paciente.mae_id || '',
        conjuge_id: paciente.conjuge_id || '',
      })
    }
  }, [paciente])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.cpf && !isValidCPF(form.cpf)) {
      setError('CPF inválido.')
      return
    }
    if (form.cpf_pagante && !isValidCPF(form.cpf_pagante)) {
      setError('CPF do pagante inválido.')
      return
    }
    setLoading(true)
    try {
      const payload = {
        ...form,
        data_nascimento: form.data_nascimento,
      }
      if (isEdit) {
        await api.put(`/pacientes/${paciente.id}`, payload)
      } else {
        await api.post('/pacientes', payload)
      }
      onSaved()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao salvar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">{isEdit ? 'Editar paciente' : 'Novo paciente'}</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-700 rounded-md text-sm">{error}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
              <input name="nome" value={form.nome} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data de nascimento *</label>
              <input type="date" name="data_nascimento" value={form.data_nascimento} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CPF</label>
              <input name="cpf" value={form.cpf} onChange={(e) => setForm((p) => ({ ...p, cpf: formatCPF(e.target.value) }))} placeholder="000.000.000-00" className="w-full px-3 py-2 border border-gray-300 rounded-md" maxLength={14} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
              <input name="telefone" value={form.telefone} onChange={(e) => setForm((p) => ({ ...p, telefone: formatPhone(e.target.value) }))} placeholder="(00) 00000-0000" className="w-full px-3 py-2 border border-gray-300 rounded-md" maxLength={15} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
              <input name="endereco" value={form.endereco} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
              <textarea name="observacoes" value={form.observacoes} onChange={handleChange} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div className="md:col-span-2 flex items-center gap-2">
              <input type="checkbox" name="declara_ir" checked={form.declara_ir} onChange={handleChange} className="rounded" />
              <label className="text-sm text-gray-700">Declara IR</label>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CPF pagante</label>
              <input name="cpf_pagante" value={form.cpf_pagante} onChange={(e) => setForm((p) => ({ ...p, cpf_pagante: formatCPF(e.target.value) }))} placeholder="000.000.000-00" className="w-full px-3 py-2 border border-gray-300 rounded-md" maxLength={14} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome pagante</label>
              <input name="nome_pagante" value={form.nome_pagante} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Dentista responsável</label>
              <select name="dentista_responsavel_id" value={form.dentista_responsavel_id} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md">
                <option value="">—</option>
                {dentistas.map((d) => (
                  <option key={d.id} value={d.id}>{d.nome}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pai (paciente)</label>
              <select name="pai_id" value={form.pai_id} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md">
                <option value="">—</option>
                {pacientes.filter((p) => !paciente || p.id !== paciente.id).map((p) => (
                  <option key={p.id} value={p.id}>{p.nome}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mãe (paciente)</label>
              <select name="mae_id" value={form.mae_id} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md">
                <option value="">—</option>
                {pacientes.filter((p) => !paciente || p.id !== paciente.id).map((p) => (
                  <option key={p.id} value={p.id}>{p.nome}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cônjuge (paciente)</label>
              <select name="conjuge_id" value={form.conjuge_id} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md">
                <option value="">—</option>
                {pacientes.filter((p) => !paciente || p.id !== paciente.id).map((p) => (
                  <option key={p.id} value={p.id}>{p.nome}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">Cancelar</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">Salvar</button>
          </div>
        </form>
      </div>
    </div>
  )
}
