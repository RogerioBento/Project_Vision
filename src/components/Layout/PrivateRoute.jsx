import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/**
 * Protege rotas que exigem autenticação.
 * allowedCargos: array de cargos permitidos (ex: ['ADMIN', 'DENTISTA']). Se omitido, qualquer usuário autenticado pode acessar.
 */
export default function PrivateRoute({ children, allowedCargos = null }) {
  const { isAuthenticated, user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-600">Carregando...</div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedCargos && !allowedCargos.includes(user.cargo)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-red-600 font-medium">Sem permissão para acessar esta página.</div>
      </div>
    )
  }

  return children
}
