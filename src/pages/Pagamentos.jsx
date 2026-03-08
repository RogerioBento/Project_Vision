import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useLocation } from 'react-router-dom'
import { formatCPF, formatDate } from '../utils/formatters'

const METODOS = ['DINHEIRO', 'CARTAO_DEBITO', 'CARTAO_CREDITO', 'PIX', 'TRANSFERENCIA']

export default function Pagamentos() {
  const { user } = useAuth()
  const location = useLocation()
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pacienteId, setPacienteId] = useState(location.state?.pacienteId || '')
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [metodo, setMetodo] = useState('')
  const [parcelado, setParcelado] = useState('')
  const [loading, setLoading] = useState(true)
  const [expandId, setExpandId] = useState(null)
  const [detalhe, setDetalhe] = useState(null)
  const [showNovo, setShowNovo] = useState(false)
  const [pacientes, setPacientes] = useState([])
  const [dentistas, setDentistas] = useState([])
  const [form, setForm] = useState({ paciente_id: location.state?.pacienteId || '', dentista_id: user?.cargo === 'DENTISTA' ? user.id : '', atendimento_id: location.state?.atendimentoId || '', valor_total: '', metodo_pagamento: 'DINHEIRO', parcelado: false, numero_parcelas: 1, observacoes: '' })

  const load = () => {
    setLoading(true)
    const params = { page }
    if (pacienteId) params.paciente_id = pacienteId
    if (inicio) params.inicio = inicio
    if (fim) params.fim = fim
    if (metodo) params.metodo = metodo
    if (parcelado !== '') params.parcelado = parcelado
    api.get('/pagamentos', { params }).then((r) => {
      setItems(r.data.data?.items ?? [])
      setTotal(r.data.data?.total ?? 0)
    }).catch(() => { setItems([]); setTotal(0) }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, pacienteId, inicio, fim, metodo, parcelado])

  useEffect(() => {
    api.get('/pacientes', { params: { page: 1 } }).then((r) => setPacientes(r.data.data?.items ?? [])).catch(() => setPacientes([]))
    if (user?.cargo === 'ADMIN') api.get('/usuarios/dentistas').then((r) => setDentistas(r.data.data || [])).catch(() => setDentistas([]))
  }, [user?.cargo])

  const loadDetalhe = (id) => {
    api.get(`/pagamentos/${id}`).then((r) => setDetalhe(r.data.data)).catch(() => setDetalhe(null))
  }

  const imprimirRecibo = () => {
    if (!detalhe) return
    const win = window.open('', '_blank')
    const doc = win.document
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head><title>Recibo - ${detalhe.paciente_nome || 'Pagamento'}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; max-width: 480px; margin: 0 auto; }
          h1 { font-size: 18px; border-bottom: 2px solid #111; padding-bottom: 8px; }
          .campo { margin: 8px 0; }
          .label { color: #555; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; margin: 16px 0; }
          th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #ddd; }
          .total { font-weight: bold; font-size: 16px; }
        </style>
        </head>
        <body>
          <h1>Recibo de Pagamento</h1>
          <div class="campo"><span class="label">Data emissão</span><br/>${formatDate(new Date().toISOString().slice(0, 10))}</div>
          <div class="campo"><span class="label">Paciente</span><br/><strong>${detalhe.paciente_nome || '—'}</strong></div>
          <div class="campo"><span class="label">Data lançamento</span><br/>${formatDate(detalhe.data_lancamento?.slice(0, 10))}</div>
          <div class="campo"><span class="label">Valor total</span><br/><strong class="total">R$ ${Number(detalhe.valor_total).toFixed(2).replace('.', ',')}</strong></div>
          <div class="campo"><span class="label">Método</span><br/>${detalhe.metodo_pagamento || '—'}</div>
          ${detalhe.parcelado ? `<div class="campo"><span class="label">Parcelado</span><br/>${detalhe.numero_parcelas}x</div>` : ''}
          ${detalhe.observacoes ? `<div class="campo"><span class="label">Observações</span><br/>${detalhe.observacoes}</div>` : ''}
          ${detalhe.parcelas && detalhe.parcelas.length ? `
            <h2 style="font-size: 14px; margin-top: 20px;">Parcelas</h2>
            <table>
              <thead><tr><th>Parc.</th><th>Vencimento</th><th>Valor</th><th>Status</th></tr></thead>
              <tbody>
                ${detalhe.parcelas.map((p) => `<tr><td>${p.numero_parcela}</td><td>${formatDate(p.data_vencimento)}</td><td>R$ ${Number(p.valor).toFixed(2).replace('.', ',')}</td><td>${p.status}</td></tr>`).join('')}
              </tbody>
            </table>
          ` : ''}
          <p style="margin-top: 24px; font-size: 11px; color: #666;">Documento gerado pelo sistema OdontoVision.</p>
        </body>
      </html>
    `)
    doc.close()
    win.focus()
    setTimeout(() => { win.print(); win.close() }, 300)
  }

  const handlePagarParcela = async (parcelaId) => {
    try {
      await api.patch(`/parcelas/${parcelaId}/pagar`)
      if (expandId) loadDetalhe(expandId)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Erro.')
    }
  }

  const handleSubmitNovo = async (e) => {
    e.preventDefault()
    try {
      await api.post('/pagamentos', { ...form, paciente_id: form.paciente_id || undefined, valor_total: Number(form.valor_total), numero_parcelas: form.parcelado ? Number(form.numero_parcelas) : 1 })
      setShowNovo(false)
      setForm({ paciente_id: '', dentista_id: user?.cargo === 'DENTISTA' ? user.id : '', atendimento_id: '', valor_total: '', metodo_pagamento: 'DINHEIRO', parcelado: false, numero_parcelas: 1, observacoes: '' })
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao criar pagamento.')
    }
  }

  const perPage = 20
  const totalPages = Math.max(1, Math.ceil(total / perPage))

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Pagamentos</h1>

      <div className="flex flex-wrap gap-2 mb-4 items-center">
        <input type="number" placeholder="ID paciente" value={pacienteId} onChange={(e) => setPacienteId(e.target.value)} className="px-3 py-1.5 border rounded-md w-28 text-sm" />
        <input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} className="px-3 py-1.5 border rounded-md text-sm" />
        <input type="date" value={fim} onChange={(e) => setFim(e.target.value)} className="px-3 py-1.5 border rounded-md text-sm" />
        <select value={metodo} onChange={(e) => setMetodo(e.target.value)} className="px-3 py-1.5 border rounded-md text-sm">
          <option value="">Método</option>
          {METODOS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select value={parcelado} onChange={(e) => setParcelado(e.target.value)} className="px-3 py-1.5 border rounded-md text-sm">
          <option value="">Todos</option>
          <option value="1">Parcelado</option>
          <option value="0">À vista</option>
        </select>
        <button type="button" onClick={() => setShowNovo(true)} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm">Novo pagamento</button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        {loading ? <div className="p-8 text-center text-gray-500">Carregando...</div> : items.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Nenhum pagamento encontrado.</div>
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-gray-50 text-left text-sm text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Data</th>
                  <th className="px-4 py-3 font-medium">Paciente</th>
                  <th className="px-4 py-3 font-medium">Valor</th>
                  <th className="px-4 py-3 font-medium">Método</th>
                  <th className="px-4 py-3 font-medium">Parcelado</th>
                  <th className="px-4 py-3 w-20"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((p) => (
                  <>
                    <tr key={p.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 text-sm">{formatDate(p.data_lancamento?.slice(0, 10))}</td>
                      <td className="px-4 py-3 font-medium">{p.paciente_nome}</td>
                      <td className="px-4 py-3">R$ {Number(p.valor_total).toFixed(2).replace('.', ',')}</td>
                      <td className="px-4 py-3">{p.metodo_pagamento}</td>
                      <td className="px-4 py-3">{p.parcelado ? `Sim (${p.numero_parcelas}x)` : 'Não'}</td>
                      <td className="px-4 py-3"><button type="button" onClick={() => { setExpandId(expandId === p.id ? null : p.id); loadDetalhe(p.id) }} className="text-blue-600 hover:underline text-sm">{expandId === p.id ? 'Ocultar' : 'Parcelas'}</button></td>
                    </tr>
                    {expandId === p.id && detalhe && (
                      <tr key={`${p.id}-parcelas`} className="bg-gray-50/50">
                        <td colSpan={6} className="px-4 py-2">
                          <div className="text-sm space-y-1">
                            <button type="button" onClick={imprimirRecibo} className="mb-2 px-3 py-1.5 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-xs font-medium">Imprimir recibo</button>
                            {detalhe.parcelas && detalhe.parcelas.map((parc) => (
                              <div key={parc.id} className="flex items-center gap-4">
                                <span>Parcela {parc.numero_parcela}</span>
                                <span>Venc: {formatDate(parc.data_vencimento)}</span>
                                <span>R$ {Number(parc.valor).toFixed(2).replace('.', ',')}</span>
                                <span className={`px-2 py-0.5 rounded text-xs ${parc.status === 'PAGO' ? 'bg-green-100 text-green-800' : parc.status === 'ATRASADO' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>{parc.status}</span>
                                {parc.status !== 'PAGO' && <button type="button" onClick={() => handlePagarParcela(parc.id)} className="text-green-600 hover:underline">Confirmar pagamento</button>}
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
            {totalPages > 1 && (
              <div className="px-4 py-2 border-t flex justify-between text-sm text-gray-600">
                <span>{total} registro(s)</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-2 py-1 rounded border disabled:opacity-50">Anterior</button>
                  <span>Página {page} de {totalPages}</span>
                  <button type="button" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-2 py-1 rounded border disabled:opacity-50">Próxima</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showNovo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowNovo(false)}>
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold mb-4">Novo pagamento</h2>
            <form onSubmit={handleSubmitNovo} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Paciente *</label>
                <select value={form.paciente_id} onChange={(e) => setForm((p) => ({ ...p, paciente_id: e.target.value }))} required className="w-full px-3 py-2 border rounded-md">
                  <option value="">Selecione</option>
                  {pacientes.map((pac) => <option key={pac.id} value={pac.id}>{pac.nome}</option>)}
                </select>
              </div>
              {user?.cargo === 'ADMIN' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dentista *</label>
                  <select value={form.dentista_id} onChange={(e) => setForm((p) => ({ ...p, dentista_id: e.target.value }))} required className="w-full px-3 py-2 border rounded-md">
                    <option value="">Selecione</option>
                    {dentistas.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Valor total *</label>
                <input type="number" step="0.01" value={form.valor_total} onChange={(e) => setForm((p) => ({ ...p, valor_total: e.target.value }))} required className="w-full px-3 py-2 border rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Método</label>
                <select value={form.metodo_pagamento} onChange={(e) => setForm((p) => ({ ...p, metodo_pagamento: e.target.value }))} className="w-full px-3 py-2 border rounded-md">
                  {METODOS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={form.parcelado} onChange={(e) => setForm((p) => ({ ...p, parcelado: e.target.checked }))} />
                <label className="text-sm">Parcelado</label>
              </div>
              {form.parcelado && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nº parcelas</label>
                  <input type="number" min="1" value={form.numero_parcelas} onChange={(e) => setForm((p) => ({ ...p, numero_parcelas: e.target.value }))} className="w-full px-3 py-2 border rounded-md" />
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowNovo(false)} className="px-4 py-2 border rounded-md">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
