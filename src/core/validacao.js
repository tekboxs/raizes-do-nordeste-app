// Cada função devolve null quando o valor é válido, ou a mensagem de erro para mostrar ao usuário.

const digitos = (s) => (s ?? '').replace(/\D/g, '')

export function validarNome(nome) {
  const n = (nome ?? '').trim()
  if (!n) return 'Informe seu nome.'
  if (n.length < 2) return 'O nome precisa ter pelo menos 2 letras.'
  return null
}

export function validarEmail(email) {
  const e = (email ?? '').trim()
  if (!e) return 'Informe seu e-mail.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return 'Este e-mail não parece válido.'
  return null
}

export function validarSenha(senha) {
  const s = senha ?? ''
  if (s.length < 8) return 'A senha precisa ter pelo menos 8 caracteres.'
  if (!/[a-zA-Z]/.test(s) || !/\d/.test(s)) return 'Use letras e pelo menos um número.'
  return null
}

export function validarTelefone(tel) {
  const d = digitos(tel)
  if (d.length < 10 || d.length > 11) return 'Informe o telefone com DDD, ex.: (81) 99999-0000.'
  return null
}

export function validarCartao(numero) {
  const d = digitos(numero)
  if (d.length < 13 || d.length > 19) return 'Número do cartão inválido.'
  let soma = 0
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i])
    if (i % 2 === 1) {
      n *= 2
      if (n > 9) n -= 9
    }
    soma += n
  }
  return soma % 10 === 0 ? null : 'Número do cartão inválido.'
}

export function validarValidade(mmaa, hoje = new Date()) {
  const m = /^(\d{2})\/(\d{2})$/.exec((mmaa ?? '').trim())
  if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return 'Use o formato MM/AA.'
  const fimDoMes = new Date(2000 + Number(m[2]), Number(m[1]), 0, 23, 59, 59)
  return fimDoMes < hoje ? 'Cartão vencido.' : null
}

export function validarCvv(cvv) {
  return /^\d{3,4}$/.test((cvv ?? '').trim()) ? null : 'CVV deve ter 3 ou 4 dígitos.'
}

export function mascararTelefone(tel) {
  const d = digitos(tel).slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}
