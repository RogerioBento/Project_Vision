import { useState, useEffect } from 'react'
import api from '../services/api'

const CARGOS = [
  { value: 'ADMIN', label: 'Administrador' },
  { value: 'DENTISTA', label: 'Dentista' },
  { value: 'RECEPCIONISTA', label: 'Recepcionista' },
]

export default function ModalUsuarioForm({ usuario, onClose, onSaved }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    nome: '',
    email: '',
    senha: '',
    cargo: 'RECEPCIONISTA',
    ativo: true,
  })

  const isEdit = !!usuario

  useEffect(() => {
    if (usuario) {
      setForm({
        nome: usuario.nome || '',
        email: usuario.email || '',
        senha: '',
        cargo: usuario.cargo || 'RECEPCIONISTA',
        ativo: !!usuario.ativo,
      })
    }
  }, [usuario])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!isEdit && !form.senha.trim()) {
      setError('Senha é obrigatória para novo usuário.')
      return
    }
    setLoading(true)
    try {
      const payload = { nome: form.nome.trim(), email: form.email.trim(), cargo: form.cargo, ativo: form.ativo }
      if (form.senha.trim()) payload.senha = form.senha
      if (isEdit) {
        await api.put(`/usuarios/${usuario.id}`, payload)
      } else {
        await api.post('/usuarios', { ...payload, senha: form.senha })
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
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">{isEdit ? 'Editar usuário' : 'Novo usuário'}</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="p-3 bg-red-50 text-red-700 rounded-md text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
            <input name="nome" value={form.nome} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">E-mail *</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{isEdit ? 'Nova senha (deixe em branco para manter)' : 'Senha *'}</label>
            <input type="password" name="senha" value={form.senha} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder={isEdit ? '••••••••' : ''} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cargo</label>
            <select name="cargo" value={form.cargo} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md">
              {CARGOS.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          {isEdit && (
            <div className="flex items-center gap-2">
              <input type="checkbox" name="ativo" checked={form.ativo} onChange={handleChange} className="rounded" />
              <label className="text-sm text-gray-700">Ativo</label>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">Cancelar</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 disabled:opacity-50">Salvar</button>
          </div>
        </form>
      </div>
    </div>
  )
}
