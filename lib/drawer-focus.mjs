// Mantém o menu lateral isolado enquanto estiver aberto.
export function openDrawer(panel, trigger, close) {
  const doc = panel.ownerDocument
  const desktop = doc.defaultView.matchMedia('(min-width: 900px)')
  const previous = doc.body.style.overflow
  const hidden = []
  for (let node = panel; node && node !== doc.body; node = node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node || sibling.inert || sibling.classList.contains('nav-drawer-overlay')) continue
      sibling.inert = true
      hidden.push(sibling)
    }
  }
  doc.body.style.overflow = 'hidden'
  const controls = () => Array.from(panel.querySelectorAll('button:not(:disabled), a[href]'))
    .filter(el => el.tabIndex >= 0 && el.getClientRects().length)
  const focus = el => (el || panel).focus({preventScroll:true})
  focus(controls()[0])
  function handleKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'Tab') {
      const list = controls()
      const index = list.indexOf(doc.activeElement)
      if (index < 0 || (e.shiftKey ? index === 0 : index === list.length - 1)) {
        e.preventDefault()
        focus(e.shiftKey ? list.at(-1) : list[0])
      }
    }
  }
  function resize() { if (desktop.matches) close() }
  desktop.addEventListener('change', resize)
  doc.addEventListener('keydown', handleKey)
  resize()
  return () => {
    doc.removeEventListener('keydown', handleKey)
    desktop.removeEventListener('change', resize)
    doc.body.style.overflow = previous
    for (const el of hidden) el.inert = false
    if (trigger?.isConnected && trigger.getClientRects().length) focus(trigger)
  }
}
