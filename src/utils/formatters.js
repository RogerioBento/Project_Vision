/**
 * Formata CPF (11 dígitos) para XXX.XXX.XXX-XX
 * Aceita digitação parcial (1 a 11 dígitos) sem perder os dois últimos.
 */
export function formatCPF(value) {
  if (!value) return ''
  const digits = String(value).replace(/\D/g, '').slice(0, 11)
  if (digits.length === 0) return ''
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return digits.replace(/^(\d{3})(\d*)$/, '$1.$2')
  if (digits.length <= 9) return digits.replace(/^(\d{3})(\d{3})(\d*)$/, '$1.$2.$3')
  return digits.replace(/^(\d{3})(\d{3})(\d{3})(\d*)$/, '$1.$2.$3-$4')
}

/**
 * Valida CPF (11 dígitos + algoritmo dos dígitos verificadores).
 * Aceita string com ou sem formatação. Retorna true se válido.
 */
export function isValidCPF(value) {
  if (!value) return true
  const digits = String(value).replace(/\D/g, '')
  if (digits.length !== 11) return false
  if (/^(\d)\1{10}$/.test(digits)) return false
  let sum = 0
  for (let i = 0; i < 9; i++) sum += parseInt(digits[i], 10) * (10 - i)
  let rest = sum % 11
  const d1 = rest < 2 ? 0 : 11 - rest
  if (parseInt(digits[9], 10) !== d1) return false
  sum = 0
  for (let i = 0; i < 10; i++) sum += parseInt(digits[i], 10) * (11 - i)
  rest = sum % 11
  const d2 = rest < 2 ? 0 : 11 - rest
  return parseInt(digits[10], 10) === d2
}

/**
 * Formata telefone (até 11 dígitos) para (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
 */
export function formatPhone(value) {
  if (!value) return ''
  const digits = String(value).replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 10) {
    return digits.replace(/(\d{2})(\d{4})(\d{0,4})/, (_, a, b, c) =>
      c ? `(${a}) ${b}-${c}` : `(${a}) ${b}`.slice(0, 2 + 2 + 4 + digits.length)
    )
  }
  return digits.replace(/(\d{2})(\d{5})(\d{0,4})/, (_, a, b, c) =>
    c ? `(${a}) ${b}-${c}` : `(${a}) ${b}`
  )
}

/**
 * Formata data YYYY-MM-DD para DD/MM/YYYY
 */
export function formatDate(value) {
  if (!value) return ''
  const [y, m, d] = String(value).split('-')
  return d && m && y ? `${d}/${m}/${y}` : value
}

/**
 * Converte DD/MM/YYYY ou máscara para YYYY-MM-DD
 */
export function toISODate(value) {
  if (!value) return ''
  const digits = String(value).replace(/\D/g, '')
  if (digits.length === 8) {
    const d = digits.slice(0, 2)
    const m = digits.slice(2, 4)
    const y = digits.slice(4, 8)
    return `${y}-${m}-${d}`
  }
  return value
}
