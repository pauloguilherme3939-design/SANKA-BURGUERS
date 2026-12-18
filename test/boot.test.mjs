import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

for (const file of ['index.html','cardapio.html']) {
  const html = readFileSync(new URL('../'+file,import.meta.url),'utf8')
  function start(){
    const status={isConnected:true}, retry={hidden:true}
    let expire
    const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes('boot-status'))[1]
    runInNewContext(script,{
      document:{getElementById:id=>({'boot-status':status,'boot-retry':retry})[id]},
      setTimeout(fn,ms){assert.equal(ms,10000);expire=fn}
    })
    return {status,retry,expire}
  }
  test(file+' antecipa conexão e mantém ordem de execução',()=>{
    const hint=html.indexOf('rel="preconnect" href="https://unpkg.com" crossorigin="anonymous"')
    const react=html.indexOf('https://unpkg.com/react@')
    const dom=html.indexOf('https://unpkg.com/react-dom@')
    assert.ok(hint>=0 && hint<react && react<dom && dom<html.indexOf('<script defer src="/dist/'))
  })
  test(file+' apresenta recuperação após espera e orientação sem JS',()=>{
    assert.ok(html.includes('id="boot-retry" hidden href="/'+file+'"'))
    assert.match(html,/<noscript>Ative o JavaScript/)
    const {status,retry,expire}=start()
    assert.match(status.textContent,/Carregando/)
    assert.ok(retry.hidden)
    expire()
    assert.equal(retry.hidden,false)
    assert.match(status.textContent,/conexão/)
  })
  test(file+' não interfere após montagem do aplicativo',()=>{
    const {status,retry,expire}=start()
    status.isConnected=false
    expire()
    assert.ok(retry.hidden)
  })
}
