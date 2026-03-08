import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const menuItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/pacientes', label: 'Pacientes', icon: '👤' },
  { to: '/atendimentos', label: 'Atendimentos', icon: '📋' },
  { to: '/agenda', label: 'Agenda', icon: '📅' },
  { to: '/odontograma', label: 'Odontograma', icon: '🦷' },
  { to: '/procedimentos', label: 'Procedimentos', icon: '📝' },
  { to: '/pagamentos', label: 'Pagamentos', icon: '💰' },
  { to: '/inadimplentes', label: 'Inadimplentes', icon: '⚠️' },
  { to: '/relatorios', label: 'Relatórios', icon: '📈' },
  { to: '/usuarios', label: 'Usuários', icon: '👥', cargos: ['ADMIN'] },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const visibleItems = menuItems.filter((item) => {
    if (!item.cargos) return true
    return item.cargos.includes(user?.cargo)
  })

  return (
    <aside className="w-56 bg-sidebar min-h-screen flex flex-col text-white">
      <div className="p-4 border-b border-sidebar-active/50">
        <h1 className="font-semibold text-lg">OdontoVision</h1>
        <p className="text-xs text-gray-300 mt-0.5">BentoSystems</p>
      </div>
      <nav className="flex-1 p-2 space-y-0.5">
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                isActive ? 'bg-sidebar-active text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-sidebar-active/50">
        <div className="text-xs text-gray-400 mb-1">{user?.nome}</div>
        <div className="text-xs text-gray-500 mb-2">
          <span
            className={`inline-block px-2 py-0.5 rounded ${
              user?.cargo === 'ADMIN'
                ? 'bg-purple-600/80'
                : user?.cargo === 'DENTISTA'
                ? 'bg-blue-600/80'
                : 'bg-green-600/80'
            }`}
          >
            {user?.cargo}
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full py-1.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-md transition-colors"
        >
          Sair
        </button>
      </div>
    </aside>
  )
}
