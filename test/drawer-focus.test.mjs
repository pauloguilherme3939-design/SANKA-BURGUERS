import test from 'node:test'
import assert from 'node:assert/strict'
import {openDrawer} from '../lib/drawer-focus.mjs'

function setup(){
  let closes=0
  const media=Object.assign(new EventTarget(),{matches:false})
  const doc=Object.assign(new EventTarget(),{defaultView:{matchMedia:()=>media}})
  function node(parent,overlay=false){
    const el={ownerDocument:doc,parentElement:parent,children:[],inert:false,isConnected:true,tabIndex:0,
      getClientRects:()=>[1],focus(){doc.activeElement=this},classList:{contains:()=>overlay}}
    parent?.children.push(el)
    return el
  }
  doc.body=node()
  doc.body.style={overflow:'auto'}
  const root=node(doc.body),nav=node(root),trigger=node(nav),overlay=node(root,true)
  const panel=node(root),main=node(root),other=node(doc.body)
  other.inert=true
  const first=node(panel),last=node(panel),hidden=node(panel)
  hidden.getClientRects=()=>[]
  panel.querySelectorAll=()=>panel.children
  const cleanup=openDrawer(panel,trigger,()=>closes++)
  function key(key,shiftKey=false){
    const event=Object.assign(new Event('keydown',{cancelable:true}),{key,shiftKey})
    doc.dispatchEvent(event)
    return event.defaultPrevented
  }
  return {doc,media,trigger,overlay,panel,main,other,first,last,cleanup,key,count:()=>closes}
}
test('isola o fundo e mantém o fechamento pela camada externa',()=>{
  const h=setup()
  assert.equal(h.main.inert,true)
  assert.equal(h.overlay.inert,false)
  assert.equal(h.doc.body.style.overflow,'hidden')
  assert.equal(h.doc.activeElement,h.first)
})
test('Tab e Shift+Tab circulam entre controles visíveis',()=>{
  const h=setup()
  assert.equal(h.key('Tab'),false)
  assert.ok(h.key('Tab',true))
  assert.equal(h.doc.activeElement,h.last)
  assert.ok(h.key('Tab'))
  assert.equal(h.doc.activeElement,h.first)
})
test('Escape fecha uma vez e a limpeza restaura foco e rolagem',()=>{
  const h=setup()
  assert.ok(h.key('Escape'))
  h.cleanup()
  h.key('Escape')
  assert.equal(h.count(),1)
  assert.equal(h.doc.activeElement,h.trigger)
  assert.equal(h.doc.body.style.overflow,'auto')
  assert.equal(h.main.inert,false)
  assert.equal(h.other.inert,true)
})
test('mudança para desktop fecha o menu e remove o listener',()=>{
  const h=setup()
  h.media.matches=true
  h.media.dispatchEvent(new Event('change'))
  h.cleanup()
  h.media.dispatchEvent(new Event('change'))
  assert.equal(h.count(),1)
})
test('menu sem controles mantém o foco no painel',()=>{
  const h=setup()
  h.panel.children=[]
  h.key('Tab')
  assert.equal(h.doc.activeElement,h.panel)
})
