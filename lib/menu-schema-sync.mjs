// Sincronização de preços do Menu JSON-LD; auditor pré-inauguração.
// Não recalcula nem modifica o catálogo, o checkout ou a disponibilidade.
// Node >=20; nenhuma conexão, dependência externa ou credencial.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ALIASES = new Map([
  ['Fritas 500 g', 'SK-P01'],
  ['Fritas Sanka 500 g', 'SK-P02'],
  ['Mandioca 500 g', 'SK-P03'],
  ['Salgados Sortidos — 25 unidades', 'SK-P04'],
])
const digits = (v) => typeof v === 'number' || typeof v === 'string'
const cents = (value) => {
  if (!digits(value) || !/^\d+(?:\.\d{1,2})?$/.test(String(value))) return null
  const [whole, decimal=''] = String(value).split('.')
  const n = Number(whole) * 100 + Number(decimal.padEnd(2, '0'))
  return Number.isSafeInteger(n) && n >= 0 ? n : null
}
const formatPrice = n => (n / 100).toFixed(2)

// Parsing of script elements of exact MIME type, not arbitrary JS execution.
export function readJsonLd(html) {
  const blocks = []
  const re = /<!--[\s\S]*?-->|<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi
  for (const match of html.matchAll(re)) {
    if (match[1] === undefined) continue
    if (!/(?:^|\s)type\s*=\s*(['"])application\/ld\+json\1/i.test(match[1])) continue
    const body = match[2]
    const begin = match.index + match[0].indexOf('>') + 1
    let value; let error
    try { value = JSON.parse(body) } catch (e) { error = String(e.message) }
    blocks.push({ begin, end: begin + body.length, value, error })
  }
  return blocks
}
const isType = (node, type) => node && (Array.isArray(node['@type']) ? node['@type'].includes(type) : node['@type'] === type)
function* walk(x) {
  if (!x || typeof x !== 'object') return
  if (Array.isArray(x)) { for (const entry of x) yield* walk(entry); return }
  yield x
  for (const v of Object.values(x)) yield* walk(v)
}

export function auditLaunchSeo(html, catalog) {
  const findings = []
  const add = (severity, code, detail) => findings.push({ severity, code, ...detail })
  const byId = new Map(), byName = new Map()
  if (!Array.isArray(catalog?.items) || !catalog.items.length) {
    add('error','CATALOG_INVALID',{message:'Catálogo ausente ou vazio; não usar como fonte.'})
  } else {
    for (const item of catalog.items) {
      if (!item || typeof item.id !== 'string' || !/^SK-[A-Z]\d{2,}$/.test(item.id) ||
          typeof item.name !== 'string' || !item.name.trim() || cents(item.price) === null || cents(item.price) === 0) {
        add('error','CATALOG_ITEM_INVALID',{id:item?.id ?? null})
        continue
      }
      if (byId.has(item.id) || byName.has(item.name)) {
        add('error','CATALOG_DUPLICATE',{id:item.id,name:item.name})
        continue
      }
      byId.set(item.id,item); byName.set(item.name,item)
    }
  }
  const blocks = readJsonLd(html)
  if (!blocks.length) add('error','JSONLD_ABSENT',{message:'Nenhum bloco JSON-LD encontrado.'})
  const matched = new Set()
  let menuItems = 0, faqQuestions = 0, menuNodes = 0, restaurants = 0
  for (const block of blocks) {
    if (block.error) { add('error','JSONLD_INVALID',{message:block.error}); continue }
    for (const node of walk(block.value)) {
      if (isType(node,'Menu')) menuNodes++
      if (isType(node,'Restaurant')) restaurants++
      if (isType(node,'MenuItem')) {
        menuItems++
        const byExplicitId = typeof node.sku === 'string' ? byId.get(node.sku) : null
        const byLabel = byName.get(node.name) || byId.get(ALIASES.get(node.name))
        if (typeof node.sku === 'string' && (!byExplicitId || (byLabel && byExplicitId.id !== byLabel.id))) {
          add('error','SCHEMA_SKU_CONFLICT',{name:node.name,sku:node.sku}); continue
        }
        const item = byExplicitId || byLabel
        if (!item) { add('error','SCHEMA_UNKNOWN_ITEM',{name:node.name ?? null}); continue }
        if (matched.has(item.id)) add('warning','SCHEMA_DUPLICATE_ITEM',{id:item.id,name:item.name})
        matched.add(item.id)
        if (!node.offers || Array.isArray(node.offers) || !isType(node.offers,'Offer')) {
          add('error','SCHEMA_OFFER_INVALID',{id:item.id,name:item.name}); continue
        }
        if (node.offers.priceCurrency !== 'BRL') add('error','SCHEMA_CURRENCY_INVALID',{id:item.id,name:item.name,actual:node.offers.priceCurrency ?? null})
        const actual = cents(node.offers.price), expected = cents(item.price)
        if (actual === null) add('error','SCHEMA_PRICE_INVALID',{id:item.id,name:item.name,actual:node.offers.price ?? null})
        else if (actual !== expected) add('error','SCHEMA_PRICE_MISMATCH',{id:item.id,name:item.name,actual:formatPrice(actual),expected:formatPrice(expected)})
      }
      if (isType(node,'Question')) {
        faqQuestions++
        const q = String(node.name || ''), answer = node.acceptedAnswer?.text
        // Escopo deliberadamente estreito: pergunta sobre pedir/comprar pelo WhatsApp.
        if (/\b(ped(?:ir|ido)|comprar)\b/i.test(q) && /whatsapp/i.test(q)) {
          if (typeof answer !== 'string' || !/(?:^\s*não\b|pedidos?\s+(?:ainda\s+)?(?:indispon[ií]ve(?:l|is)|desativados?|fechados?)|ainda\s+não\s+(?:recebemos|aceitamos))/i.test(answer) || /^\s*sim\b/i.test(answer) || /\b(?:voc[eê]\s+)?j[aá]\s+pode\s+(?:pedir|comprar|montar\s+(?:o\s+|um\s+)?pedido|finalizar\s+(?:o\s+|um\s+)?pedido)/i.test(answer)) {
            add('error','PRELAUNCH_ORDER_CLAIM',{question:q,message:'Confirme que pedidos ainda não estão disponíveis; alinhe o texto visível e o JSON-LD.'})
          }
        }
      }
    }
  }
  if (!restaurants) add('error','RESTAURANT_SCHEMA_ABSENT',{})
  // Menu embutido na home é opcional; se existe, auditar todos os itens.
  if (menuNodes) for (const item of byId.values()) if (!matched.has(item.id)) {
    add('warning','CATALOG_ITEM_NOT_IN_HOME_SCHEMA',{id:item.id,name:item.name,message:'Verificar cardápio público: não adicionar automaticamente dados que não aparecem na página.'})
  }
  if (faqQuestions) add('warning','FAQ_VISIBILITY_REVIEW',{message:'Conferir se as perguntas e respostas do JSON-LD correspondem a conteúdo realmente acessível ao visitante; remover markup desativado.'})
  return {
    counts:{catalogItems:byId.size,menuNodes,menuItems,matchedItems:matched.size,faqQuestions,restaurants},
    findings,
    errors:findings.filter(f=>f.severity==='error').length,
    warnings:findings.filter(f=>f.severity==='warning').length,
  }
}

// Gera somente uma cópia candidata; não altera o HTML de entrada nem o catálogo.
// Não corrige questões comerciais/FAQ nem completa produtos omitidos.
export function preparePriceOnlyCopy(html,catalog) {
  const before = auditLaunchSeo(html,catalog)
  const fatal = before.findings.filter(f=>f.severity==='error' && !['SCHEMA_PRICE_MISMATCH','PRELAUNCH_ORDER_CLAIM'].includes(f.code))
  if (fatal.length) throw new Error('Bloqueio estrutural: '+fatal.map(f=>f.code).join(', '))
  const byId = new Map(catalog.items.map(v=>[v.id,v]))
  const byName = new Map(catalog.items.map(v=>[v.name,v]))
  let repaired = 0, result = html
  for (const b of readJsonLd(html).reverse()) {
    let changed = false
    for (const node of walk(b.value)) if (isType(node,'MenuItem')) {
      const item = byId.get(node.sku) || byName.get(node.name) || byId.get(ALIASES.get(node.name))
      if (cents(node.offers.price)!==cents(item.price)) {
        node.offers.price = formatPrice(cents(item.price))
        repaired++; changed = true
      }
    }
    if (changed) {
      // Serialização segura para elemento script: impede fechamento por texto de catálogo.
      const body = '\n'+JSON.stringify(b.value,null,2).replace(/</g,'\\u003c')+'\n'
      result = result.slice(0,b.begin)+body+result.slice(b.end)
    }
  }
  return {html:result,repaired,before,after:auditLaunchSeo(result,catalog)}
}


// Integração ao build: mesma fonte de preço dos pedidos. Mantém FAQ e catálogo.
export function syncMenuSchema(rootDir = '.') {
  const htmlPath = resolve(rootDir,'index.html')
  const catalogPath = resolve(rootDir,'lib/order-catalog.json')
  const html = readFileSync(htmlPath,'utf8')
  const catalog = JSON.parse(readFileSync(catalogPath,'utf8'))
  const r = preparePriceOnlyCopy(html,catalog)
  if (r.repaired) writeFileSync(htmlPath,r.html,'utf8')
  return r.repaired
}
