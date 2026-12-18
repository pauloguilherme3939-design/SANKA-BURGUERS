import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {syncSiteDomain} from '../lib/site-domain.mjs'

const old = 'https://sankaburguers.vercel.app'
const target = 'https://novo.example'
function site(t, domain=target) {
  const rootDir=mkdtempSync(join(tmpdir(),'sanka-domain-'))
  t.after(()=>rmSync(rootDir,{recursive:true,force:true}))
  for(const dir of ['lib','admin']) mkdirSync(join(rootDir,dir))
  const put=(file,text)=>writeFileSync(join(rootDir,file),text)
  const get=file=>readFileSync(join(rootDir,file),'utf8')
  put('lib/brand.js',"siteUrl: '"+domain+"'")
  put('index.html','<link href="'+old+'/" rel="canonical">')
  put('robots.txt','Sitemap: '+old+'/sitemap.xml')
  put('sitemap.xml','<loc>'+old+'/cardapio.html</loc>')
  return {get,put,run:(previousOrigins=[])=>syncSiteDomain({rootDir,previousOrigins})}
}
test('migra links e metadados preservando caminhos, parâmetros e fragmentos',t=>{
  const {get,put,run}=site(t)
  put('admin/a.html','<meta content="'+old+'/a?x=1#b">')
  assert.equal(run(),target)
  assert.equal(get('admin/a.html'),'<meta content="'+target+'/a?x=1#b">')
  assert.equal(get('robots.txt'),'Sitemap: '+target+'/sitemap.xml')
  assert.equal(get('sitemap.xml'),'<loc>'+target+'/cardapio.html</loc>')
  assert.equal(run(),target)
  assert.equal(get('index.html'),'<link href="'+target+'/" rel="canonical">')
})
test('preserva links externos e nomes parecidos',t=>{
  const {get,put,run}=site(t)
  const external=old+'.example/a https://outro.example/?url='+old+'/b'
  put('links.html',external)
  run()
  assert.equal(get('links.html'),external)
})
test('canonical desconhecido exige origem anterior explícita',t=>{
  const {get,put,run}=site(t)
  const other='https://antigo.example'
  put('z.html',"<link rel='canonical' href='"+other+"/'>")
  assert.throws(()=>run(),/origem não autorizada/)
  assert.ok(get('index.html').includes(old))
  run([other])
  assert.ok(get('z.html').includes(target))
})
test('canonical duplicado interrompe a troca',t=>{
  const {get,put,run}=site(t)
  put('index.html',get('index.html').repeat(2))
  assert.throws(()=>run(),/mais de um canonical/)
})
for (const [file,bad] of [['robots.txt','Sitemap: https://outro.example/map'],['sitemap.xml','<loc>https://outro.example/</loc>']]) {
  test('valida '+file+' antes de escrever',t=>{
    const {put,get,run}=site(t)
    put(file,bad)
    assert.throws(()=>run(),/origem não autorizada/)
    assert.ok(get('index.html').includes(old))
  })
}
test('rejeita destino inválido antes de alterar arquivos',t=>{
  for(const domain of ['http://novo.example','https://localhost','https://127.0.0.1',target+'/a/..',target+'?x',target+'#a','https://user@novo.example',target+':8080']){
    const {run,get}=site(t,domain)
    assert.throws(()=>run(),/HTTPS/)
    assert.ok(get('index.html').includes(old))
  }
})
test('bilhete preserva QR e texto juntos até a etapa de impressão',t=>{
  const {put,get,run}=site(t)
  const printed='<svg aria-label="'+old+'/"></svg> '+new URL(old).host
  put('bilhete.html',printed)
  run()
  assert.equal(get('bilhete.html'),printed)
})
