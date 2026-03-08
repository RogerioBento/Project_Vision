import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import ModalUsuarioForm from '../components/ModalUsuarioForm'

const CARGOS = { ADMIN: 'Administrador', DENTISTA: 'Dentista', RECEPCIONISTA: 'Recepcionista' }

export default function Usuarios() {
  const { user: authUser } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/usuarios')
      .then((r) => setItems(r.data.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleToggleAtivo = async (u) => {
    if (u.id === authUser?.id) return
    try {
      await api.patch(`/usuarios/${u.id}/toggle-ativo`)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Erro.')
    }
  }

  const handleDelete = async (u) => {
    if (u.id === authUser?.id) {
      alert('Não é possível excluir o próprio usuário.')
      return
    }
    if (!confirm(`Excluir usuário "${u.nome}"?`)) return
    try {
      await api.delete(`/usuarios/${u.id}`)
      load()
      setEditing(null)
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao excluir.')
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Usuários</h1>

      <div className="mb-4">
        <button
          type="button"
          onClick={() => { setEditing(null); setShowModal(true) }}
          className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700"
        >
          Novo usuário
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Carregando...</p>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Nome</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">E-mail</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Cargo</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Ações</th>
              </tr>
            </thead>
            <tbody>
              {items.map((u) => (
                <tr key={u.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-800">{u.nome}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{u.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{CARGOS[u.cargo] || u.cargo}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 text-xs rounded-full ${u.ativo ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
                      {u.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggleAtivo(u)}
                      disabled={u.id === authUser?.id}
                      className="text-sm text-teal-600 hover:underline disabled:opacity-50 disabled:cursor-not-allowed mr-2"
                    >
                      {u.ativo ? 'Desativar' : 'Ativar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setEditing(u); setShowModal(true) }}
                      className="text-sm text-gray-600 hover:underline mr-2"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(u)}
                      disabled={u.id === authUser?.id}
                      className="text-sm text-red-600 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && <p className="p-4 text-gray-500 text-center">Nenhum usuário cadastrado.</p>}
        </div>
      )}

      {showModal && (
        <ModalUsuarioForm
          usuario={editing}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSaved={load}
        />
      )}
    </div>
  )
}
