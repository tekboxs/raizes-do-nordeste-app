import { describe, it, expect } from 'vitest'
import { validarEmail, validarSenha, validarTelefone, validarNome, validarCartao, validarValidade, validarCvv } from './validacao'

describe('validações de cadastro', () => {
  it('e-mail', () => {
    expect(validarEmail('ana@exemplo.com')).toBe(null)
    expect(validarEmail('ana@')).toMatch(/e-mail/i)
    expect(validarEmail('')).toMatch(/informe/i)
  })

  it('senha com 8+ caracteres, letra e número', () => {
    expect(validarSenha('abc12345')).toBe(null)
    expect(validarSenha('abc123')).toMatch(/8/)
    expect(validarSenha('abcdefgh')).toMatch(/número/)
  })

  it('telefone brasileiro com DDD', () => {
    expect(validarTelefone('(81) 99999-0000')).toBe(null)
    expect(validarTelefone('81 3333-0000')).toBe(null)
    expect(validarTelefone('9999-0000')).toMatch(/DDD/)
  })

  it('nome com pelo menos 2 letras', () => {
    expect(validarNome('Jo')).toBe(null)
    expect(validarNome(' ')).toMatch(/informe/i)
  })
})

describe('validações do cartão (ambiente do parceiro)', () => {
  it('número pelo algoritmo de Luhn', () => {
    expect(validarCartao('4111 1111 1111 1111')).toBe(null)
    expect(validarCartao('4111 1111 1111 1112')).toMatch(/inválido/)
    expect(validarCartao('4111')).toMatch(/inválido/)
  })

  it('validade não pode estar vencida', () => {
    const hoje = new Date('2026-11-25')
    expect(validarValidade('12/26', hoje)).toBe(null)
    expect(validarValidade('10/26', hoje)).toMatch(/vencido/)
    expect(validarValidade('13/27', hoje)).toMatch(/MM\/AA/)
  })

  it('CVV de 3 ou 4 dígitos', () => {
    expect(validarCvv('123')).toBe(null)
    expect(validarCvv('12')).toMatch(/CVV/)
  })
})
