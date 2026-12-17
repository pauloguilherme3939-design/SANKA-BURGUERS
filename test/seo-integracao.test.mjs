import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import { preparePriceOnlyCopy } from '../lib/menu-schema-sync.mjs';
const root=new URL('../',import.meta.url),read=f=>fs.readFileSync(new URL(f,root),'utf8');const publicPages=['index.html','cardapio.html'];
test('metadados públicos locais são coerentes com a localização sem declarar preço ou modalidade nova',()=>{for(const file of publicPages){const html=read(file);assert.match(html,/<title>[^<]*Prensadão em Rio Claro/);assert.match(html,/<meta name="description" content="[^"]*Jardim Primavera/);assert.doesNotMatch(html,/<meta name="description" content="[^"]*(?:R\$|retirada|Só delivery)/i);assert.doesNotMatch(html,/<meta name="robots" content="noindex/);}});
test('canonical e sitemap preservam o domínio público sem apontar para preview',()=>{const brand=read('lib/brand.js'),origin=brand.match(/siteUrl:\s*'([^']+)'/)[1];for(const f of publicPages){const html=read(f);assert(html.includes('rel="canonical" href="'+origin+'/'));assert.doesNotMatch(html,/canonical[^>]*(?:localhost|127\.0\.0\.1)/);}const locations=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);assert.equal(locations.length,2);assert(locations.every(u=>u.startsWith(origin+'/')));});
test('Restaurant mantém endereço confirmado e Instagram informado, sem inventar prova social',()=>{const html=read('index.html'),data=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);assert.equal(data['@type'],'Restaurant');assert.match(data.address.streetAddress,/46.*250.*Jardim Primavera/);assert.equal(data.address.addressLocality,'Rio Claro');assert(data.sameAs.includes('https://www.instagram.com/sanka.burger019/'));assert(!data.aggregateRating);assert(!data.geo);});
test('admin e pedido continuam noindex e rastreáveis para essa diretiva, mantendo API e dados fora de robots',()=>{const robots=read('robots.txt');for(const f of ['admin-clube.html','admin-pedidos.html','pedido.html']){assert.match(read(f),/<meta name="robots" content="noindex/);assert(!robots.includes('Disallow: /'+f));}assert.match(robots,/Disallow: \/api\//);assert.match(robots,/Disallow: \/data\//);});
test('páginas legadas seguem redirecionadas e recebem noindex sem reativação',()=>{const config=JSON.parse(read('vercel.json'));for(const name of ['lanche-prensado-rio-claro','delivery-hamburgueria-rio-claro','hamburgueria-artesanal-rio-claro','hamburguer-grande-rio-claro','melhor-hamburgueria-rio-claro']){assert(config.redirects.some(r=>r.source==='/'+name+'.html'&&r.destination==='/cardapio.html'));assert.match(read(name+'.html'),/<meta name="robots" content="noindex, follow"/);}assert.match(read('lib/brand.js'),/isLocalSeoPagesActive:\s*false/);});
test('deploy das branches de revisão bloqueado; master não tem regra alterada', () => {
  const c = JSON.parse(read('vercel.json')), rules = c.git.deploymentEnabled;
  const branches = ['codex/integracao-seletiva-master-20261105', 'codex/sprint7-cardapio-legivel-20261105', 'codex/sprint8-cardapio-comercial-20261105', 'codex/seo-menu-schema-20261217'];
  assert.deepEqual(Object.keys(rules), branches);
  for (const branch of branches) assert.equal(rules[branch], false);
  assert(!('master' in rules));
  assert.equal(c.buildCommand, 'npm run build');
  assert.equal(c.outputDirectory, '.');
});

test('preços do Menu JSON-LD seguem o catálogo de pedidos sem alterar a oferta comercial', () => {
  const catalog = JSON.parse(read('lib/order-catalog.json'));
  const result = preparePriceOnlyCopy(read('index.html'), catalog);
  assert.equal(result.repaired, 0, 'Metadados desatualizados; sincronize no build antes de publicar');
});
