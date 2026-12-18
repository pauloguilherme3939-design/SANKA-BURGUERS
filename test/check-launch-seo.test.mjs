import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { auditLaunchSeo, preparePriceOnlyCopy, readJsonLd, syncMenuSchema } from '../lib/menu-schema-sync.mjs'
const catalog = { items:[
  {id:'SK-L01',name:'X-Teste',price:25.9},
  {id:'SK-P01',name:'Fritas',price:29.9}
]}
const rest={'@type':'Restaurant',name:'Sanka Burgers'}
const item=(name,price,extras={})=>({'@type':'MenuItem',name,offers:{'@type':'Offer',price,priceCurrency:'BRL'},...extras})
const menu=(...items)=>({'@type':'Menu',hasMenuSection:[{'@type':'MenuSection',hasMenuItem:items}]})
const faq=(answer)=>({'@type':'FAQPage',mainEntity:[{'@type':'Question',name:'Posso pedir pelo WhatsApp?',acceptedAnswer:{'@type':'Answer',text:answer}}]})
const script=(v)=>'<script type="application/ld+json">'+JSON.stringify(v)+'</script>'
const page=(...nodes)=>'<!doctype html><html><head>'+nodes.map(script).join('')+'</head><body><h1>Cardápio</h1></body></html>'
const codes=(r)=>r.findings.map(v=>v.code)
const good=page(rest,menu(item('X-Teste','25.90'),item('Fritas 500 g',29.9)),faq('Não. Ainda não aceitamos pedidos.'))
test('prelaunch coerente: dois preços, alias explícito, FAQ negativa',()=>{
  const r=auditLaunchSeo(good,catalog)
  assert.equal(r.errors,0)
  assert.equal(r.counts.matchedItems,2)
})
test('detecta preço obsoleto em centavos',()=>{
  const r=auditLaunchSeo(page(rest,menu(item('X-Teste','18.90'))),catalog)
  const f=r.findings.find(v=>v.code==='SCHEMA_PRICE_MISMATCH')
  assert.deepEqual([f.actual,f.expected],['18.90','25.90'])
})
test('catálogo ausente é bloqueador',()=>assert.ok(codes(auditLaunchSeo(good,{})).includes('CATALOG_INVALID')))
test('catálogo vazio é bloqueador',()=>assert.ok(codes(auditLaunchSeo(good,{items:[]})).includes('CATALOG_INVALID')))
test('ID ou nome duplicado não é fonte válida',()=>assert.ok(codes(auditLaunchSeo(good,{items:[...catalog.items,catalog.items[0]]})).includes('CATALOG_DUPLICATE')))
test('valor com precisão inválida no catálogo é bloqueado',()=>assert.ok(codes(auditLaunchSeo(good,{items:[{...catalog.items[0],price:25.999}]})).includes('CATALOG_ITEM_INVALID')))
test('texto de dinheiro com vírgula no JSON-LD não é aceito como número decimal',()=>assert.ok(codes(auditLaunchSeo(page(rest,menu(item('X-Teste','25,90'))),catalog)).includes('SCHEMA_PRICE_INVALID')))
test('moeda incorreta é bloqueada',()=>assert.ok(codes(auditLaunchSeo(page(rest,menu(item('X-Teste',25.9,{offers:{'@type':'Offer',price:25.9,priceCurrency:'USD'}}))),catalog)).includes('SCHEMA_CURRENCY_INVALID')))
test('nome sem correspondência não é associado por aproximação',()=>assert.ok(codes(auditLaunchSeo(page(rest,menu(item('X-Teste Novo',25.9))),catalog)).includes('SCHEMA_UNKNOWN_ITEM')))
test('SKU explícito em conflito com nome bloqueia',()=>assert.ok(codes(auditLaunchSeo(page(rest,menu(item('X-Teste',25.9,{sku:'SK-P01'}))),catalog)).includes('SCHEMA_SKU_CONFLICT')))
test('SKU explícito desconhecido não é ignorado',()=>assert.ok(codes(auditLaunchSeo(page(rest,menu(item('X-Teste',25.9,{sku:'SK-L99'}))),catalog)).includes('SCHEMA_SKU_CONFLICT')))
test('oferta ausente bloqueia',()=>assert.ok(codes(auditLaunchSeo(page(rest,menu({'@type':'MenuItem',name:'X-Teste'})),catalog)).includes('SCHEMA_OFFER_INVALID')))
test('cardápio parcial gera aviso e não inventa itens públicos',()=>assert.ok(codes(auditLaunchSeo(page(rest,menu(item('X-Teste',25.9))),catalog)).includes('CATALOG_ITEM_NOT_IN_HOME_SCHEMA')))
test('menu embutido é opcional e não produz faltas artificiais',()=>{
  const r=auditLaunchSeo(page(rest),catalog); assert.equal(r.errors,0);assert.equal(r.warnings,0)
})
test('FAQ afirmativa de pedido impede liberação',()=>assert.ok(codes(auditLaunchSeo(page(rest,faq('Sim. Monte o pedido e finalize pelo WhatsApp.')),catalog)).includes('PRELAUNCH_ORDER_CLAIM')))
test('FAQ ambígua também impede liberação',()=>assert.ok(codes(auditLaunchSeo(page(rest,faq('Em breve.')),catalog)).includes('PRELAUNCH_ORDER_CLAIM')))
test('JSON-LD malformado não é ignorado',()=>assert.ok(codes(auditLaunchSeo(page(rest)+'<script type="application/ld+json">{oops}</script>',catalog)).includes('JSONLD_INVALID')))
test('script comum não é interpretado como JSON-LD',()=>assert.equal(readJsonLd('<script>throw Error()</script>'+script(rest)).length,1))
test('coleção @graph e atributos em caixa mista são aceitos',()=>assert.equal(auditLaunchSeo("<SCRIPT nonce='x' type='application/ld+json'>"+JSON.stringify({'@graph':[rest,menu(item('X-Teste',25.9))]})+"</SCRIPT>",catalog).errors,0))
test('cópia candidata corrige apenas preço e mantém HTML externo ao JSON-LD',()=>{
  const html=page(rest,menu(item('X-Teste','18.90')),faq('Sim. Monte o pedido e finalize pelo WhatsApp.'))
  const saved=JSON.stringify(catalog)
  const r=preparePriceOnlyCopy(html,catalog)
  assert.equal(r.repaired,1)
  assert.ok(!codes(r.after).includes('SCHEMA_PRICE_MISMATCH'))
  assert.ok(codes(r.after).includes('PRELAUNCH_ORDER_CLAIM'))
  assert.ok(r.html.includes('<body><h1>Cardápio</h1></body>'))
  assert.equal(JSON.stringify(catalog),saved)
  assert.ok(html.includes('18.90'))
})
test('cópia é idempotente',()=>{
  const first=preparePriceOnlyCopy(page(rest,menu(item('X-Teste',18.9))),catalog)
  const second=preparePriceOnlyCopy(first.html,catalog)
  assert.equal(second.repaired,0); assert.equal(second.html,first.html)
})
test('não repara estrutura desconhecida',()=>assert.throws(()=>preparePriceOnlyCopy(page(rest,menu(item('Nome incorreto',18.9))),catalog),/Bloqueio estrutural/))
test('CLI: não sobrescreve nem o HTML de origem',()=>{
  const dir=mkdtempSync(join(tmpdir(),'sanka-seo-'))
  try {
    const input=join(dir,'index.html'), cat=join(dir,'catalog.json')
    const html=page(rest,menu(item('X-Teste',18.9)))
    writeFileSync(input,html);writeFileSync(cat,JSON.stringify(catalog))
    const path=new URL('../scripts/check-launch-seo.mjs',import.meta.url).pathname
    const r=spawnSync(process.execPath,[path,input,cat,'--price-copy',input],{encoding:'utf8'})
    assert.equal(r.status,2);assert.equal(readFileSync(input,'utf8'),html)
  } finally {rmSync(dir,{recursive:true,force:true})}
})
test('FAQ contraditória bloqueia ainda que comece com Não',()=>assert.ok(codes(auditLaunchSeo(page(rest,faq('Não. Você já pode pedir pelo WhatsApp.')),catalog)).includes('PRELAUNCH_ORDER_CLAIM')))
test('data-type não é MIME type de JSON-LD',()=>assert.equal(readJsonLd('<script data-type="application/ld+json">not json</script>'+script(rest)).length,1))

test('comentário HTML não é tratado como bloco ativo de JSON-LD',()=>{
  const html='<!-- '+script(menu(item('X-Teste',1)))+' -->'+good
  assert.equal(auditLaunchSeo(html,catalog).errors,0)
})
test('sync do build usa catálogo sem alterá-lo e é idempotente',()=>{
  const dir=mkdtempSync(join(tmpdir(),'sanka-seo-build-'))
  try {
    mkdirSync(join(dir,'lib'))
    const index=join(dir,'index.html'), cat=join(dir,'lib','order-catalog.json')
    const html=page(rest,menu(item('X-Teste','18.90')),faq('Sim. Monte o pedido e finalize pelo WhatsApp.'))
    const original=JSON.stringify(catalog)
    writeFileSync(index,html);writeFileSync(cat,original)
    assert.equal(syncMenuSchema(dir),1)
    const result=readFileSync(index,'utf8')
    assert.ok(!codes(auditLaunchSeo(result,catalog)).includes('SCHEMA_PRICE_MISMATCH'))
    assert.ok(codes(auditLaunchSeo(result,catalog)).includes('PRELAUNCH_ORDER_CLAIM'))
    assert.equal(syncMenuSchema(dir),0)
    assert.equal(readFileSync(index,'utf8'),result)
    assert.equal(readFileSync(cat,'utf8'),original)
  } finally {rmSync(dir,{recursive:true,force:true})}
})
test('sync do build não grava HTML se o catálogo/markup não for identificável',()=>{
  const dir=mkdtempSync(join(tmpdir(),'sanka-seo-build-invalid-'))
  try {
    mkdirSync(join(dir,'lib'))
    const index=join(dir,'index.html'), cat=join(dir,'lib','order-catalog.json')
    const html=page(rest,menu(item('Nome inexistente','18.90')))
    writeFileSync(index,html);writeFileSync(cat,JSON.stringify(catalog))
    assert.throws(()=>syncMenuSchema(dir),/Bloqueio estrutural/)
    assert.equal(readFileSync(index,'utf8'),html)
  } finally {rmSync(dir,{recursive:true,force:true})}
})
