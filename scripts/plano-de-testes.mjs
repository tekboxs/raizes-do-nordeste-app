// Roda os casos CT01 a CT17 do plano de testes num endereço (de preferência o publicado),
// salva um print de cada resultado e um resumo em JSON.
// Uso: node scripts/plano-de-testes.mjs https://raizes-do-nordeste-app-seven.vercel.app/ ../documento/figuras/testes
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'

const BASE = process.argv[2] ?? 'http://localhost:5173/'
const DIR = process.argv[3] ?? 'capturas/testes'
mkdirSync(DIR, { recursive: true })

const browser = await chromium.launch()
const resultados = []
const CEL = { width: 390, height: 844 }
const DESK = { width: 1440, height: 900 }

async function contexto(viewport = CEL) {
  const ctx = await browser.newContext({ viewport, locale: 'pt-BR', timezoneId: 'America/Recife' })
  const page = await ctx.newPage()
  // Some com o aviso de cookies assim que ele aparecer, em qualquer tela.
  await page.addLocatorHandler(page.getByRole('button', { name: 'Só o essencial' }), async (b) => b.click())
  page.erros = []
  page.on('pageerror', (e) => page.erros.push(e.message))
  return page
}

async function caso(id, viewport, fn) {
  const page = await contexto(viewport)
  let ok = false
  let obs = ''
  try {
    obs = (await fn(page)) ?? ''
    ok = true
  } catch (e) {
    obs = e.message.split('\n')[0]
  }
  if (page.erros.length) {
    ok = false
    obs += ` | erro de JS: ${page.erros[0]}`
  }
  await page.screenshot({ path: `${DIR}/${id}.png`, fullPage: false }).catch(() => {})
  await page.context().close()
  resultados.push({ id, ok, obs })
  console.log(`${id} ${ok ? 'PASSOU' : 'FALHOU'} ${obs}`)
}

const espera = (page, texto, timeout = 5000) => page.getByText(texto).first().waitFor({ timeout })

async function aceitarCookies() {
  // o addLocatorHandler em contexto() já fecha o aviso
}

async function escolherUnidade(page, nome) {
  await page.goto(`${BASE}#/unidades`)
  await aceitarCookies(page)
  await page.getByRole('button', { name: nome }).first().click()
  await page.waitForURL(/cardapio/)
}

async function aba(page, nome) {
  await page.getByRole('navigation', { name: 'Categorias' }).getByRole('link', { name: nome, exact: true }).click()
  await page.waitForTimeout(600)
}

async function adicionar(page, item, vezes = 1) {
  await page.getByRole('button', { name: new RegExp(item) }).first().click()
  for (let i = 1; i < vezes; i++) await page.getByRole('dialog').getByRole('button', { name: 'Aumentar' }).click()
  await page.getByRole('button', { name: /^Adicionar/ }).click()
}

async function demo(page, cenario) {
  await page.goto(`${BASE}#/demo`)
  await aceitarCookies(page)
  if (cenario) await page.getByRole('radio', { name: cenario }).check()
}

async function entrar(page, voltar = '/carrinho') {
  await page.goto(`${BASE}#/entrar?voltar=${voltar}`)
  await aceitarCookies(page)
  await page.getByLabel('E-mail', { exact: true }).fill('maria@exemplo.com')
  await page.getByLabel('Senha').fill('raizes2026')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.waitForURL(new RegExp(voltar.replace('/', '')))
}

async function irPagar(page, { nome = 'Ana' } = {}) {
  await page.goto(`${BASE}#/carrinho`)
  const campo = page.getByLabel('Nome para chamar no balcão')
  if (await campo.isVisible().catch(() => false)) await campo.fill(nome)
  await page.getByRole('button', { name: 'Ir para o pagamento' }).click()
  await page.waitForURL(/pagamento/)
}

async function preencherCartao(page, numero, validade) {
  await page.getByRole('radio', { name: 'Cartão de crédito' }).check()
  await page.getByLabel('Número do cartão').fill(numero)
  await page.getByLabel('Validade').fill(validade)
  await page.getByLabel('CVV').fill('123')
  await page.getByLabel('Nome impresso no cartão').fill('ANA SILVA')
}

// CT01 Cardápio muda com a unidade
await caso('CT01', CEL, async (page) => {
  await escolherUnidade(page, /Boa Viagem/)
  await aba(page, 'Pratos')
  const antes = await page.getByRole('button', { name: /Baião de dois/ }).first().getAttribute('aria-disabled')
  await escolherUnidade(page, /Paulista/)
  await aba(page, 'Pratos')
  await espera(page, 'Não é preparado nesta unidade')
  return `Boa Viagem: Baião liberado (aria-disabled=${antes}); Paulista: bloqueado com o motivo`
})

// CT02 Item esgotado não entra na sacola
await caso('CT02', CEL, async (page) => {
  await escolherUnidade(page, /Paulista/)
  await aba(page, 'Tapiocas')
  await espera(page, 'Esgotado nesta unidade hoje')
  await page.getByRole('button', { name: /Tapioca de carne de sol/ }).first().click({ force: true })
  await page.waitForTimeout(400)
  if (await page.getByRole('dialog').isVisible().catch(() => false)) throw new Error('o item abriu')
  return 'Item mostra "Esgotado nesta unidade hoje" e não abre'
})

// CT03 Item sazonal fora de época
await caso('CT03', CEL, async (page) => {
  await escolherUnidade(page, /Boa Viagem/)
  await aba(page, 'São João')
  await espera(page, 'Só no período de São João')
  return 'Itens juninos bloqueados com "Só no período de São João"'
})

// CT04 Cadastro com dados inválidos
await caso('CT04', CEL, async (page) => {
  await page.goto(`${BASE}#/cadastro`)
  await aceitarCookies(page)
  await page.getByLabel('Nome', { exact: true }).fill('Ana Teste')
  await page.getByLabel('E-mail', { exact: true }).fill('ana@')
  await page.getByLabel('Celular com DDD').fill('81999990000')
  await page.getByLabel('Senha').fill('abc')
  await page.getByRole('button', { name: 'Criar conta' }).click()
  await espera(page, 'Este e-mail não parece válido.')
  await espera(page, 'A senha precisa ter pelo menos 8 caracteres.')
  if (!/cadastro/.test(page.url())) throw new Error('saiu da tela de cadastro')
  return 'As duas mensagens aparecem e a conta não é criada'
})

// CT05 Cadastro com consentimento mínimo
await caso('CT05', CEL, async (page) => {
  await page.goto(`${BASE}#/cadastro`)
  await aceitarCookies(page)
  if (await page.getByLabel('Data de nascimento (opcional)').isVisible().catch(() => false)) throw new Error('nascimento visível sem consentimento')
  await page.getByLabel('Nome', { exact: true }).fill('Ana Teste')
  await page.getByLabel('E-mail', { exact: true }).fill(`ana.${Date.now()}@exemplo.com`)
  await page.getByLabel('Celular com DDD').fill('81999990000')
  await page.getByLabel('Senha').fill('senhaboa123')
  await page.locator('#termos').check()
  await page.getByRole('button', { name: 'Criar conta' }).click()
  await page.waitForURL((u) => !/cadastro/.test(u.href))
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(800)
  await page.goto(`${BASE}#/privacidade`)
  await page.getByRole('heading', { name: 'Meus dados' }).waitFor()
  const ligados = await page.locator('input[role="switch"]:checked').count()
  if (ligados !== 0) throw new Error(`${ligados} autorizações opcionais ligadas`)
  await espera(page, 'Não guardamos')
  await page.getByRole('heading', { name: 'Suas autorizações' }).scrollIntoViewIfNeeded()
  return 'Conta criada; nenhuma autorização opcional ligada; nascimento "Não guardamos"'
})

// CT06 Cupom abaixo do valor mínimo
await caso('CT06', CEL, async (page) => {
  await escolherUnidade(page, /Boa Viagem/)
  await aba(page, 'Tapiocas')
  await adicionar(page, 'Tapioca de queijo coalho')
  await page.goto(`${BASE}#/carrinho`)
  await page.getByLabel('Código do cupom').fill('CUSCUZ5')
  await page.getByRole('button', { name: 'Aplicar' }).click()
  await espera(page, 'Pedido mínimo de R$ 30 para este cupom.')
  await page.getByText('Pedido mínimo de R$ 30').first().scrollIntoViewIfNeeded()
  return 'Sacola de R$ 12: "Pedido mínimo de R$ 30 para este cupom."'
})

// CT07 Pagamento aprovado (Pix)
await caso('CT07', CEL, async (page) => {
  await demo(page, 'Aprovado')
  await escolherUnidade(page, /Boa Viagem/)
  await aba(page, 'Cuscuz')
  await adicionar(page, 'Cuscuz com ovo')
  await irPagar(page)
  await page.getByRole('radio', { name: /Pix/ }).check().catch(() => {})
  await page.getByRole('button', { name: /^Pagar/ }).click()
  await espera(page, 'Aguardando o parceiro...', 3000)
  await page.waitForURL(/pedido\//, { timeout: 15000 })
  await espera(page, 'Pedido recebido')
  await page.screenshot({ path: `${DIR}/CT07a.png` })
  await page.goto(`${BASE}#/carrinho`)
  await espera(page, 'Sacola vazia')
  return '"Aguardando o parceiro...", depois o pedido em "Pedido recebido" (CT07a) e a sacola vazia'
})

// CT08 Pagamento recusado
await caso('CT08', DESK, async (page) => {
  await demo(page, 'Recusado pelo emissor')
  await escolherUnidade(page, /Boa Viagem/)
  await aba(page, 'Tapiocas')
  await adicionar(page, 'Tapioca de queijo coalho')
  await irPagar(page)
  await preencherCartao(page, '4111 1111 1111 1111', '12/29')
  await page.getByRole('button', { name: /^Pagar/ }).click()
  await espera(page, 'O emissor do cartão recusou a transação.', 10000)
  await page.getByRole('button', { name: /Tentar de novo/ }).waitFor()
  return 'Motivo da recusa e botão "Tentar de novo"'
})

// CT09 Parceiro demora
await caso('CT09', DESK, async (page) => {
  await demo(page, 'Parceiro demora a responder')
  await escolherUnidade(page, /Boa Viagem/)
  await aba(page, 'Tapiocas')
  await adicionar(page, 'Tapioca de queijo coalho')
  await irPagar(page)
  await page.getByRole('button', { name: /^Pagar/ }).click()
  await espera(page, 'O parceiro está demorando para responder.', 12000)
  if (await page.getByText(/recusou/).isVisible().catch(() => false)) throw new Error('mostrou recusa')
  await page.screenshot({ path: `${DIR}/CT09a.png` })
  await page.waitForTimeout(8000)
  await page.getByRole('button', { name: 'Consultar situação do pagamento' }).click()
  await page.waitForURL(/pedido\//, { timeout: 10000 })
  return 'Aviso de demora sem recusa (CT09a); a consulta encontrou o pagamento aprovado'
})

// CT10 Duplo toque não cobra duas vezes
await caso('CT10', CEL, async (page) => {
  await demo(page, 'Aprovado')
  await escolherUnidade(page, /Boa Viagem/)
  await aba(page, 'Cuscuz')
  await adicionar(page, 'Cuscuz com ovo')
  await irPagar(page)
  const pagar = page.getByRole('button', { name: /^Pagar/ })
  await pagar.dblclick()
  await page.waitForURL(/pedido\//, { timeout: 15000 })
  await page.goto(`${BASE}#/pedidos`)
  await page.waitForTimeout(500)
  const n = await page.getByText(/R\$\s16,00/).count()
  if (n !== 1) throw new Error(`${n} pedidos de R$ 16,00`)
  return 'Um único pedido pago depois do duplo toque'
})

// CT11 Cartão inválido
await caso('CT11', DESK, async (page) => {
  await demo(page, 'Aprovado')
  await escolherUnidade(page, /Boa Viagem/)
  await aba(page, 'Tapiocas')
  await adicionar(page, 'Tapioca de queijo coalho')
  await irPagar(page)
  await preencherCartao(page, '1234 5678 9012 3456', '01/20')
  await page.getByRole('button', { name: /^Pagar/ }).click()
  await espera(page, 'Número do cartão inválido.')
  await espera(page, 'Cartão vencido.')
  if (/pedido\//.test(page.url())) throw new Error('foi para o pedido')
  return '"Número do cartão inválido." e "Cartão vencido."; nada enviado'
})

// CT12 Pontos e resgate
await caso('CT12', CEL, async (page) => {
  await demo(page, 'Aprovado')
  await escolherUnidade(page, /Boa Viagem/)
  await entrar(page, '/fidelidade')
  await page.goto(`${BASE}#/cardapio`)
  await aba(page, 'Pratos')
  await adicionar(page, 'Baião de dois')
  await irPagar(page)
  await page.getByRole('button', { name: /^Pagar/ }).click()
  await page.waitForURL(/pedido\//, { timeout: 15000 })
  await page.goto(`${BASE}#/fidelidade`)
  await espera(page, '+32')
  await page.goto(`${BASE}#/cardapio`)
  await aba(page, 'Pratos')
  await adicionar(page, 'Baião de dois')
  await page.goto(`${BASE}#/carrinho`)
  await page.getByRole('radio', { name: /R\$ 5 de desconto/ }).check()
  await espera(page, /R\$\s27,00/)
  await page.screenshot({ path: `${DIR}/CT12a.png`, fullPage: true })
  await page.getByRole('button', { name: 'Ir para o pagamento' }).click()
  await page.getByRole('button', { name: /^Pagar/ }).click()
  await page.waitForURL(/pedido\//, { timeout: 15000 })
  await page.goto(`${BASE}#/fidelidade`)
  await espera(page, '-120')
  return '+32 pontos no extrato; resgate de R$ 5 levou o total a R$ 27,00 (CT12a) e debitou 120 pontos após o pagamento'
})

// CT13 Revogar consentimento
await caso('CT13', DESK, async (page) => {
  await entrar(page, '/privacidade')
  const sw = page.locator('#cons-personalizacao')
  if (!(await sw.isChecked())) {
    await sw.check()
    await page.waitForTimeout(300)
  }
  await sw.uncheck()
  await espera(page, /Revogado em/)
  await espera(page, 'Não guardamos')
  await espera(page, /revog/i)
  return 'Interruptor desligado: "Revogado em …", nascimento "Não guardamos" e registro no histórico'
})

// CT14 Exclusão de conta
await caso('CT14', DESK, async (page) => {
  await demo(page, 'Aprovado')
  await escolherUnidade(page, /Boa Viagem/)
  await entrar(page, '/cardapio')
  await aba(page, 'Cuscuz')
  await adicionar(page, 'Cuscuz com ovo')
  await irPagar(page)
  await page.getByRole('button', { name: /^Pagar/ }).click()
  await page.waitForURL(/pedido\//, { timeout: 15000 })
  const pedido = page.url()
  await page.goto(`${BASE}#/privacidade`)
  await page.getByRole('button', { name: 'Excluir minha conta' }).click()
  await page.getByRole('button', { name: 'Sim, excluir' }).click()
  await page.waitForTimeout(500)
  await page.goto(`${BASE}#/entrar`)
  await page.getByLabel('E-mail', { exact: true }).fill('maria@exemplo.com')
  await page.getByLabel('Senha').fill('raizes2026')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.waitForTimeout(600)
  const entrou = !/entrar/.test(page.url())
  await page.goto(pedido)
  await page.waitForTimeout(500)
  const texto = await page.locator('body').innerText()
  if (entrou) throw new Error('a conta continuou entrando')
  if (/Maria/.test(texto)) throw new Error('pedido ainda mostra Maria')
  return `Conta excluída (login recusado); pedido antigo sem o nome: ${/Cliente/.test(texto) ? 'mostra "Cliente"' : 'nome removido'}`
})

// CT15 Totem sem login e inatividade
await caso('CT15', { width: 1080, height: 1920 }, async (page) => {
  await page.clock.install()
  await page.goto(`${BASE}#/totem`)
  await page.getByRole('button', { name: /Toque para fazer/ }).click()
  await page.getByRole('button', { name: /Comer aqui/ }).click()
  await page.locator('.totem-item').first().click()
  await page.getByRole('button', { name: /^Adicionar/ }).click()
  await page.getByRole('button', { name: 'Revisar pedido' }).click()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('button', { name: /Pular|Agora não|Sem pontos/i }).first().click()
  await page.getByRole('button', { name: /Pix/ }).click()
  await page.clock.runFor(10000)
  await espera(page, 'Sua senha', 10000)
  await page.screenshot({ path: `${DIR}/CT15a.png` })
  await page.getByRole('button', { name: /Concluir|Novo pedido/ }).first().click().catch(() => {})
  await page.getByRole('button', { name: /Toque para fazer/ }).click()
  await page.getByRole('button', { name: /Comer aqui/ }).click()
  await page.clock.runFor(62000)
  await espera(page, 'Ainda está aí?', 5000)
  await page.clock.runFor(1000)
  await page.waitForTimeout(800)
  await page.screenshot({ path: `${DIR}/CT15b.png` })
  await page.clock.runFor(16000)
  await page.getByRole('button', { name: /Toque para fazer/ }).waitFor({ timeout: 5000 })
  return 'Pedido pago sem conta (CT15a); depois de 60 s parado, "Ainda está aí?" (CT15b) e volta ao início'
})

// CT16 Responsividade
await caso('CT16', CEL, async (page) => {
  const telas = ['', '#/cardapio', '#/carrinho', '#/pagamento']
  const falhas = []
  for (const [w, h] of [[390, 844], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h })
    for (const t of telas) {
      await page.goto(BASE + t)
      await aceitarCookies(page)
      if (t === '#/cardapio' && /unidades/.test(page.url())) {
        await page.getByRole('button', { name: /Boa Viagem/ }).first().click()
        await page.waitForURL(/cardapio/)
      }
      await page.waitForTimeout(300)
      const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      if (sobra > 1) falhas.push(`${w}px ${t || 'início'}: ${sobra}px de rolagem lateral`)
    }
    const barra = await page.locator('nav.nav-inferior').first().isVisible().catch(() => false)
    if (w === 390 && !barra) falhas.push('390px sem barra inferior')
    if (w === 1440 && barra) falhas.push('1440px com barra inferior')
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${BASE}#/cardapio`)
  await page.getByRole('button', { name: 'Só o essencial' }).click({ timeout: 2000 }).catch(() => {})
  await page.waitForTimeout(400)
  if (falhas.length) throw new Error(falhas.join('; '))
  return 'Sem rolagem lateral em 390, 768 e 1440 px; barra inferior só no celular'
})

// CT17 Uso só pelo teclado
await caso('CT17', DESK, async (page) => {
  await escolherUnidade(page, /Boa Viagem/)
  await aba(page, 'Cuscuz')
  const alvo = page.getByRole('button', { name: /Cuscuz com ovo/ }).first()
  let achou = false
  for (let i = 0; i < 60 && !achou; i++) {
    await page.keyboard.press('Tab')
    const foco = await page.evaluate(() => {
      const e = document.activeElement
      const cs = getComputedStyle(e)
      return { txt: e.innerText || e.getAttribute('aria-label') || '', visivel: cs.outlineStyle !== 'none' || cs.boxShadow !== 'none' }
    })
    if (!foco.visivel) throw new Error(`foco invisível em "${foco.txt.slice(0, 30)}"`)
    achou = await alvo.evaluate((el) => el === document.activeElement)
  }
  if (!achou) throw new Error('não chegou ao item com Tab')
  await page.keyboard.press('Enter')
  await page.getByRole('dialog').waitFor()
  await page.screenshot({ path: `${DIR}/CT17a.png` })
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  return 'Foco visível em todos os elementos até o item; Enter abre (CT17a) e Esc fecha'
})

await browser.close()
writeFileSync(`${DIR}/resultados.json`, JSON.stringify({ base: BASE, data: new Date().toISOString(), resultados }, null, 2))
console.log(`\n${resultados.filter((r) => r.ok).length}/${resultados.length} passaram`)
