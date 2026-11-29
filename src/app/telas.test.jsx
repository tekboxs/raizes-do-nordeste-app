import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AppProvider } from '../estado/AppProvider'
import { ESTADO_INICIAL } from '../estado/estado'
import { Rotas } from './App'
import creditos from '../dados/creditos-fotos.json'

function abrir(rota, estado = {}) {
  return render(
    <AppProvider estadoInicial={{ ...ESTADO_INICIAL, cookies: 'essenciais', ...estado }}>
      <MemoryRouter initialEntries={[rota]}>
        <Rotas />
      </MemoryRouter>
    </AppProvider>,
  )
}

describe('telas', () => {
  it('cadastro exige aceite dos termos e mostra erros de validação', async () => {
    abrir('/cadastro')
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(screen.getByText('Confira os campos marcados abaixo.')).toBeInTheDocument()
    expect(screen.getByText(/é preciso aceitar os termos/)).toBeInTheDocument()
    expect(screen.getByText('Informe seu nome.')).toBeInTheDocument()
  })

  it('consentimentos opcionais começam desmarcados e a data de nascimento só aparece com personalização', async () => {
    abrir('/cadastro')
    expect(screen.getByLabelText(/programa de fidelidade/)).not.toBeChecked()
    expect(screen.queryByLabelText(/Data de nascimento/)).not.toBeInTheDocument()
    await userEvent.click(screen.getByLabelText(/ofertas personalizadas/))
    expect(screen.getByLabelText(/Data de nascimento/)).toBeInTheDocument()
  })

  it('quiosque mostra pratos de cozinha completa como indisponíveis', () => {
    abrir('/cardapio', { unidadeId: 'sp-paulista' })
    expect(screen.getByRole('button', { name: /Baião de dois.*Não é preparado nesta unidade/ })).toHaveAttribute('aria-disabled', 'true')
  })

  it('cardápio em bento: o primeiro item disponível de cada categoria vira o bloco grande', () => {
    abrir('/cardapio', { unidadeId: 'recife-boa-viagem' })
    expect(screen.getByRole('button', { name: /^Tapioca de coco/ })).toHaveClass('destaque')
    expect(screen.getByRole('button', { name: /^Tapioca de queijo coalho/ })).not.toHaveClass('destaque')
  })

  it('cardápio mostra o pedido em andamento com link para acompanhar', () => {
    const pedido = {
      id: 'RNTESTE1',
      canal: 'app',
      tempoPreparoMin: 12,
      pagamento: { estado: 'aprovado', em: Date.now(), tentativas: [] },
    }
    abrir('/cardapio', { unidadeId: 'recife-boa-viagem', pedidos: [pedido] })
    const link = screen.getByRole('link', { name: /Pedido .* recebido/ })
    expect(link).toHaveAttribute('href', '/pedido/RNTESTE1')
  })

  it('login com senha errada mostra mensagem genérica', async () => {
    abrir('/entrar')
    await userEvent.type(screen.getByLabelText('E-mail'), 'maria@exemplo.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'errada123')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('E-mail ou senha incorretos.')).toBeInTheDocument()
  })

  it('sacola sem conta exige nome para chamada', async () => {
    abrir('/carrinho', { unidadeId: 'recife-boa-viagem', carrinho: [{ linhaId: 'cafe-coado', itemId: 'cafe-coado', qtd: 1, obs: '' }] })
    await userEvent.click(screen.getByRole('button', { name: 'Ir para o pagamento' }))
    expect(screen.getByText('Informe seu nome.')).toBeInTheDocument()
  })
  it('créditos das fotos citam item, autor e licença de cada imagem', () => {
    abrir('/creditos')
    expect(screen.getByRole('heading', { name: 'Créditos das fotos' })).toBeInTheDocument()
    const linhas = screen.getAllByRole('row').slice(1)
    expect(linhas).toHaveLength(creditos.length)
    expect(screen.getByRole('row', { name: /Baião de dois.*Zé Carlos Barretta.*CC BY 2.0/ })).toBeInTheDocument()
  })

  it('rodapé leva aos créditos das fotos', () => {
    abrir('/')
    expect(screen.getByRole('link', { name: 'Créditos das fotos' })).toHaveAttribute('href', '/creditos')
  })
})
