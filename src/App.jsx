import { Routes, Route, Navigate } from 'react-router-dom'
import PrivateRoute from './components/Layout/PrivateRoute'
import Layout from './components/Layout/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Pacientes from './pages/Pacientes'
import Atendimentos from './pages/Atendimentos'
import Agenda from './pages/Agenda'
import Odontograma from './pages/Odontograma'
import Pagamentos from './pages/Pagamentos'
import Inadimplentes from './pages/Inadimplentes'
import Relatorios from './pages/Relatorios'
import Usuarios from './pages/Usuarios'
import Placeholder from './pages/Placeholder'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="pacientes" element={<Pacientes />} />
        <Route path="atendimentos" element={<Atendimentos />} />
        <Route path="agenda" element={<Agenda />} />
        <Route path="odontograma" element={<Odontograma />} />
        <Route path="procedimentos" element={<Placeholder title="Procedimentos" />} />
        <Route path="pagamentos" element={<Pagamentos />} />
        <Route path="inadimplentes" element={<Inadimplentes />} />
        <Route path="relatorios" element={<Relatorios />} />
        <Route path="usuarios" element={<PrivateRoute allowedCargos={['ADMIN']}><Usuarios /></PrivateRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
