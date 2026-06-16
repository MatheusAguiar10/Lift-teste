import './style.css'

type Cliente = { id: number; nome: string; cpf: string; email: string }
type Pedido = { id: number; cliente: number; data: string }
type Produto = { id: number; nome: string; valor: number }
type Item = { pedido: number; produto: number; quantidade: number }

const app = document.querySelector<HTMLDivElement>('#app')!

const api = <T>(rota: string) => fetch(`/api/${rota}`).then((r) => r.json() as Promise<T>)
const real = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const qtd = (v: number) => v.toLocaleString('pt-BR')

let pedidos: Pedido[] = []
let clientePorId = new Map<number, Cliente>()
let produtoPorId = new Map<number, Produto>()
let itens: Item[] = []

const itensDoPedido = (id: number) => itens.filter((i) => i.pedido === id)
const totalPedido = (id: number) =>
  itensDoPedido(id).reduce((s, i) => s + i.quantidade * (produtoPorId.get(i.produto)?.valor ?? 0), 0)

const layout = (conteudo: string) => `
  <div class="min-h-screen bg-slate-50 text-slate-800">
    <header class="border-b border-slate-200 bg-white">
      <div class="mx-auto flex max-w-4xl items-center px-6 py-4">
        <img src="/lift.png" alt="Lift" class="h-7" />
      </div>
    </header>
    <main class="mx-auto max-w-4xl px-6 py-8">${conteudo}</main>
  </div>`

function telaLista() {
  const linhas = pedidos
    .map((p) => {
      const cliente = clientePorId.get(p.cliente)?.nome ?? '—'
      return `
        <tr data-id="${p.id}" class="cursor-pointer border-t border-slate-100 hover:bg-slate-50">
          <td class="px-5 py-3 font-medium text-slate-700">#${p.id}</td>
          <td class="px-5 py-3 text-slate-600">${cliente}</td>
          <td class="px-5 py-3 text-slate-600">${p.data}</td>
          <td class="px-5 py-3 text-right text-slate-700">${real(totalPedido(p.id))}</td>
        </tr>`
    })
    .join('')

  app.innerHTML = layout(`
    <div class="mb-6">
      <h1 class="text-xl font-semibold text-slate-800">Lista de Pedidos</h1>
      <p class="text-sm text-slate-500">Clique em um pedido para ver os detalhes.</p>
    </div>
    <div class="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <table class="w-full text-sm">
        <thead>
          <tr class="text-left text-xs uppercase tracking-wide text-slate-500">
            <th class="px-5 py-3 font-medium">Pedido</th>
            <th class="px-5 py-3 font-medium">Cliente</th>
            <th class="px-5 py-3 font-medium">Data</th>
            <th class="px-5 py-3 text-right font-medium">Valor</th>
          </tr>
        </thead>
        <tbody>${linhas}</tbody>
      </table>
    </div>`)

  app.querySelectorAll<HTMLTableRowElement>('tr[data-id]').forEach((tr) =>
    tr.addEventListener('click', () => telaDetalhe(Number(tr.dataset.id))),
  )
}

function telaDetalhe(id: number) {
  const pedido = pedidos.find((p) => p.id === id)!
  const cliente = clientePorId.get(pedido.cliente)

  const linhas = itensDoPedido(id)
    .map((i) => {
      const produto = produtoPorId.get(i.produto)
      const total = i.quantidade * (produto?.valor ?? 0)
      return `
        <tr class="border-t border-slate-100">
          <td class="px-5 py-3 text-slate-500">#${i.produto}</td>
          <td class="px-5 py-3 text-slate-700">${produto?.nome ?? '—'}</td>
          <td class="px-5 py-3 text-right text-slate-600">${qtd(i.quantidade)}</td>
          <td class="px-5 py-3 text-right text-slate-700">${real(total)}</td>
        </tr>`
    })
    .join('')

  const campo = (rotulo: string, valor: string) =>
    `<p><span class="text-xs uppercase tracking-wide text-slate-400">${rotulo}</span><br>${valor}</p>`

  app.innerHTML = layout(`
    <button data-voltar class="mb-4 text-sm text-sky-600 hover:underline">&larr; Voltar para a lista</button>
    <div class="mb-5 flex items-center justify-between">
      <h1 class="text-xl font-semibold text-slate-800">Informações do Pedido</h1>
      <span class="text-slate-400">Pedido #${pedido.id}</span>
    </div>

    <section class="mb-5 overflow-hidden rounded-lg border border-slate-200 bg-white">
      <header class="border-b border-slate-200 bg-slate-50 px-5 py-3 text-sm font-medium text-slate-600">Dados do Cliente</header>
      <div class="grid gap-4 px-5 py-4 text-sm text-slate-700 sm:grid-cols-2">
        ${campo('Nome', cliente?.nome ?? '—')}
        ${campo('CPF', cliente?.cpf ?? '—')}
        ${campo('Data', pedido.data)}
        ${campo('E-mail', cliente?.email ?? '—')}
      </div>
    </section>

    <section class="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <header class="border-b border-slate-200 bg-slate-50 px-5 py-3 text-sm font-medium text-slate-600">Itens do Pedido</header>
      <table class="w-full text-sm">
        <thead>
          <tr class="text-left text-xs uppercase tracking-wide text-slate-500">
            <th class="px-5 py-3 font-medium">Código</th>
            <th class="px-5 py-3 font-medium">Produto</th>
            <th class="px-5 py-3 text-right font-medium">Quantidade</th>
            <th class="px-5 py-3 text-right font-medium">Valor</th>
          </tr>
        </thead>
        <tbody>${linhas}</tbody>
      </table>
    </section>

    <p class="mt-5 text-right text-lg">
      <span class="text-slate-500">Total:</span>
      <span class="font-semibold text-slate-800">${real(totalPedido(id))}</span>
    </p>`)

  app.querySelector('[data-voltar]')?.addEventListener('click', telaLista)
}

async function iniciar() {
  app.innerHTML = layout('<p class="text-slate-400">Carregando pedidos…</p>')
  try {
    const [clientes, listaPedidos, produtos, listaItens] = await Promise.all([
      api<Cliente[]>('Clientes'),
      api<Pedido[]>('Pedidos'),
      api<Produto[]>('Produtos'),
      api<Item[]>('ItensPedido'),
    ])
    pedidos = listaPedidos
    itens = listaItens
    clientePorId = new Map(clientes.map((c) => [c.id, c]))
    produtoPorId = new Map(produtos.map((p) => [p.id, p]))
    telaLista()
  } catch {
    app.innerHTML = layout('<p class="text-red-500">Não foi possível carregar os dados da API.</p>')
  }
}

iniciar()
