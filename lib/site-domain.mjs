// Domínio público em uma fonte só (lib/brand.js -> siteUrl).
// Migração de origem explícita: não inferir novos domínios a partir de canonicals
// nem substituir pedaços de URLs de terceiros. Validar a árvore antes de gravar.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { isIP } from 'node:net'

const KNOWN_ORIGINS = [
  'https://sankaburguers.vercel.app',
  'https://sankaburgers.com.br',
  'https://www.sankaburgers.com.br',
]

function parseOrigin(raw, label) {
  let url
  try { url = new URL(raw) } catch { throw new Error(`${label}: origem HTTPS inválida`) }
  const labels = url.hostname.split('.')
  if (!/^https:\/\/[a-z0-9.-]+\/?$/i.test(raw) ||
      url.protocol !== 'https:' || url.username || url.password || url.port ||
      url.pathname !== '/' || url.search || url.hash || /[@?#]/.test(raw) ||
      isIP(url.hostname) || labels.length < 2 || url.hostname.length > 253 ||
      !labels.every(s => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(s))) {
    throw new Error(`${label}: informe apenas a origem HTTPS de um domínio, sem caminho, credenciais ou query`)
  }
  return url.origin
}

export function readSiteUrl(file = 'lib/brand.js') {
  const m = readFileSync(file, 'utf8').match(/^\s*siteUrl:\s*'([^']+)'/m)
  if (!m) throw new Error('lib/brand.js: siteUrl não encontrado')
  return parseOrigin(m[1], 'lib/brand.js: siteUrl')
}

function attrs(tag) {
  const map = new Map()
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+))/g)) {
    const key = m[1].toLowerCase()
    if (map.has(key)) throw new Error(`link: atributo duplicado ${key}`)
    map.set(key, m[2] ?? m[3] ?? m[4])
  }
  return map
}

function canonicalUrls(text) {
  const urls = []
  for (const m of text.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<link\b([^>]*)>/gi)) {
    const a = attrs(m[1])
    if ((a.get('rel') || '').toLowerCase().split(/\s+/).includes('canonical')) {
      urls.push(a.get('href') || '')
    }
  }
  return urls
}

function assertOwnedUrl(raw, allowed, where) {
  let url
  try { url = new URL(raw) } catch { throw new Error(`${where}: URL absoluta inválida`) }
  if (url.protocol !== 'https:' || url.username || url.password || !allowed.has(url.origin)) {
    throw new Error(`${where}: origem não autorizada (${url.origin}); confirme o domínio anterior antes de migrar`)
  }
}

function validateMetadata(file, text, allowed) {
  if (file.endsWith('.html')) {
    const urls = canonicalUrls(text)
    if (urls.length > 1) throw new Error(`${file}: mais de um canonical`)
    for (const url of urls) assertOwnedUrl(url, allowed, `${file}: canonical`)
  } else if (file === 'sitemap.xml') {
    const urls = [...text.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)]
    if (!urls.length) throw new Error('sitemap.xml: nenhum loc encontrado')
    for (const [, url] of urls) assertOwnedUrl(url, allowed, 'sitemap.xml: loc')
  } else if (file === 'robots.txt') {
    for (const [, url] of text.matchAll(/^\s*Sitemap:\s*(\S+)\s*$/gim)) {
      assertOwnedUrl(url, allowed, 'robots.txt: sitemap')
    }
  }
}

// Reconhecer tokens de URL inteiros. Uma URL externa que contém o domínio
// antigo em sua query continua externa; não fazer replace de substring.
function rewriteOrigins(text, previous, target) {
  return text.replace(/https?:\/\/[^\s"'<>\\]+/gi, token => {
    let url
    try { url = new URL(token) } catch { return token }
    if (url.username || url.password || !previous.has(url.origin)) return token
    const origin = token.match(/^https?:\/\/[^/?#]+/i)?.[0]
    return origin ? target + token.slice(origin.length) : token
  })
}

/**
 * previousOrigins é opcional, para uma migração futura de domínio fora da
 * lista conhecida. Deve ser uma decisão explícita, nunca inferida do HTML.
 * rootDir permite validação local isolada e preserva a chamada syncSiteDomain().
 */
export function syncSiteDomain({ rootDir = '.', previousOrigins = [] } = {}) {
  const root = resolve(rootDir)
  const siteUrl = readSiteUrl(join(root, 'lib/brand.js'))
  if (!Array.isArray(previousOrigins)) throw new Error('previousOrigins deve ser uma lista')
  const previous = new Set([...KNOWN_ORIGINS, ...previousOrigins.map(
    (value) => parseOrigin(value, 'previousOrigins')
  )])
  previous.delete(siteUrl)
  const allowed = new Set([siteUrl, ...previous])
  const files = readdirSync(root, { withFileTypes: true })
    .filter(f => f.isFile() && f.name.endsWith('.html')).map(f => f.name)
    .concat(existsSync(join(root, 'admin')) ? readdirSync(join(root, 'admin'), { withFileTypes: true })
      .filter(f => f.isFile() && f.name.endsWith('.html')).map(f => `admin/${f.name}`) : [])
    .concat(['sitemap.xml', 'robots.txt'].filter(f => existsSync(join(root, f))))
    .sort()

  // Preparar e validar tudo antes da primeira escrita: domínio estranho ou
  // metadado inválido interrompem a migração sem mudanças parciais por validação.
  const targetOnly = new Set([siteUrl])
  const changes = []
  for (const file of files) {
    const path = join(root, file)
    const before = readFileSync(path, 'utf8')
    validateMetadata(file, before, allowed)
    // print-gen atualiza o SVG e o domínio impresso juntos na etapa seguinte.
    const after = file === "bilhete.html" ? before : rewriteOrigins(before, previous, siteUrl)
    validateMetadata(file, after, targetOnly)
    if (after !== before) changes.push({ path, after })
  }
  for (const { path, after } of changes) writeFileSync(path, after, 'utf8')

  console.log(`  🌐 Domínio: ${siteUrl} · ${changes.length} arquivo(s) atualizados`)
  return siteUrl
}
