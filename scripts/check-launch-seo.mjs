// Auditor explícito para pré-inauguração; não roda na inicialização do site.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { auditLaunchSeo,preparePriceOnlyCopy } from '../lib/menu-schema-sync.mjs'
function main(args) {
  const usage = 'Uso: node scripts/check-launch-seo.mjs index.html lib/order-catalog.json [--price-copy ARQUIVO_NOVO]'
  if (args.length !== 2 && !(args.length === 4 && args[2]==='--price-copy')) {
    console.error(usage); process.exitCode=2; return
  }
  const [htmlPath,catalogPath,,output]=args
  const html = readFileSync(htmlPath,'utf8')
  const catalog = JSON.parse(readFileSync(catalogPath,'utf8'))
  if (output) {
    // wx: não sobrescreve arquivo existente, nem origem, nem hard link.
    const r=preparePriceOnlyCopy(html,catalog)
    writeFileSync(resolve(output),r.html,{encoding:'utf8',flag:'wx'})
    console.log(JSON.stringify({repaired:r.repaired,before:r.before,after:r.after,output},null,2))
    process.exitCode=r.after.errors ? 1 : 0
  } else {
    const r=auditLaunchSeo(html,catalog)
    console.log(JSON.stringify(r,null,2))
    process.exitCode=r.errors ? 1 : 0
  }
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  try { main(process.argv.slice(2)) } catch (e) {
    console.error(e.message); process.exitCode=2
  }
}
