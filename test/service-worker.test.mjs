import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const worker = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const origin = 'https://sanka.example';
const PUBLIC_CACHE = 'sanka-public-v6-20261217';

function image(body, headers = {}) {
  return new Response(body, { headers: {
    'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=3600', ...headers,
  } });
}
function harness({ fetchImpl = async () => image('new'), cacheError = false, existing = [] } = {}) {
  const handlers = new Map(), storage = new Map(existing.map((name) => [name, new Map()]));
  const requests = [], removed = [];
  const events = { skipped: 0, claimed: 0, writes: 0 };
  const key = (req) => typeof req === 'string' ? req : req.url;
  const cacheApi = (map) => ({
    async match(req) { return map.get(key(req))?.clone(); },
    async put(req, response) { events.writes++; map.set(key(req), response.clone()); },
    async delete(req) { return map.delete(key(req)); },
  });
  const caches = {
    async keys() { return [...storage.keys()]; },
    async open(name) {
      if (cacheError) throw new Error('Cache unavailable');
      if (!storage.has(name)) storage.set(name, new Map());
      return cacheApi(storage.get(name));
    },
    async delete(name) { removed.push(name); return storage.delete(name); },
  };
  const self = {
    location: { origin },
    addEventListener(name, fn) { handlers.set(name, fn); },
    async skipWaiting() { events.skipped++; },
    clients: { async claim() { events.claimed++; } },
  };
  runInNewContext(worker, {
    self, caches, URL, Response,
    fetch: async (req) => { requests.push(req.url); return fetchImpl(req); },
  });
  async function lifecycle(name) {
    const waiting = [];
    handlers.get(name)({ waitUntil(p) { waiting.push(p); } });
    await Promise.all(waiting);
  }
  function dispatch(path, opts = {}) {
    const request = {
      url: path.startsWith('https://') ? path : origin + path,
      method: opts.method || 'GET', mode: opts.mode || 'cors', cache: opts.cache || 'default',
      headers: new Headers(opts.headers),
    };
    const waits = [];
    let response;
    handlers.get('fetch')({
      request, respondWith(p) { response = Promise.resolve(p); },
      waitUntil(p) { waits.push(p); },
    });
    return { response, done: () => Promise.all(waits) };
  }
  async function seed(path, response) {
    const cache = await caches.open(PUBLIC_CACHE);
    await cache.put(origin + path, response);
  }
  async function cached(path) {
    return storage.get(PUBLIC_CACHE)?.get(origin + path)?.clone();
  }
  return { lifecycle, dispatch, requests, storage, removed, events, seed, cached };
}

test('instala sem pré-carregar HTML, JavaScript ou páginas de pedidos', async () => {
  const h = harness(); await h.lifecycle('install');
  assert.equal(h.events.skipped, 1);
  assert.deepEqual(h.requests, []);
  assert.equal(h.storage.size, 0);
});
test('ativação remove somente versões antigas de cache da Sanka', async () => {
  const h = harness({ existing: ['sanka-static-v5', 'sanka-images-v5', 'sanka-public-v5', PUBLIC_CACHE, 'outro-app'] });
  await h.lifecycle('activate');
  assert.deepEqual(h.removed.sort(), ['sanka-images-v5', 'sanka-public-v5', 'sanka-static-v5']);
  assert.ok(h.storage.has('outro-app')); assert.ok(h.storage.has(PUBLIC_CACHE));
  assert.equal(h.events.claimed, 1);
});
test('não intercepta API ou mutações', async () => {
  const h = harness();
  for (const path of ['/api', '/api/', '/api/pedido', '/api/funcionamento', '/data/orders.json']) {
    assert.equal(h.dispatch(path).response, undefined, path);
  }
  for (const method of ['POST', 'PATCH', 'PUT', 'DELETE', 'HEAD']) {
    assert.equal(h.dispatch('/assets/x.webp', { method }).response, undefined, method);
  }
  assert.deepEqual(h.requests, []);
});
test('checkout, rastreamento e administração não recebem cache/offline do service worker', () => {
  const h = harness();
  for (const path of ['/pedido.html', '/pedido/ABC123', '/admin-pedidos.html',
    '/admin/pedidos.html', '/admin-clube.html', '/clube.html']) {
    assert.equal(h.dispatch(path, { mode: 'navigate' }).response, undefined, path);
  }
});
test('nenhum bundle de JavaScript é armazenado ou recuperado pelo worker', () => {
  const h = harness();
  for (const path of ['/dist/home.js', '/dist/cardapio.js?v=1', '/dist/pedido.js',
    '/dist/admin-pedidos.js', '/analytics.js', '/lib/brand.js', '/assets/test.js']) {
    assert.equal(h.dispatch(path).response, undefined, path);
  }
  assert.equal(h.events.writes, 0);
});
test('origem externa ou domínio parecido não é interceptado', () => {
  const h = harness();
  for (const path of ['https://cdn.example/assets/a.webp', 'https://sanka.example.evil.test/assets/a.webp',
    'https://sanka.example:8443/assets/a.webp']) assert.equal(h.dispatch(path).response, undefined);
});
test('não guarda assets com parâmetros, autorização, range ou bypass explícito de cache', () => {
  const h = harness();
  assert.equal(h.dispatch('/assets/a.webp?v=2').response, undefined);
  assert.equal(h.dispatch('/assets/a.webp', { headers: { Authorization: 'Bearer teste' } }).response, undefined);
  assert.equal(h.dispatch('/assets/a.webp', { headers: { Range: 'bytes=0-10' } }).response, undefined);
  for (const control of ['no-cache', 'max-age=0', 'no-store']) {
    assert.equal(h.dispatch('/assets/a.webp', { headers: { 'Cache-Control': control } }).response, undefined);
  }
  for (const cache of ['no-store', 'reload', 'no-cache']) {
    assert.equal(h.dispatch('/assets/a.webp', { cache }).response, undefined);
  }
});
test('home e cardápio online sempre recebem a resposta da rede, sem escrita de HTML', async () => {
  const h = harness({ fetchImpl: async () => new Response('HTML novo', { headers: { 'Content-Type': 'text/html' } }) });
  await h.seed('/', new Response('HTML antigo', { headers: { 'Content-Type': 'text/html' } }));
  const writes = h.events.writes;
  for (const path of ['/', '/index.html', '/cardapio.html?utm_source=instagram']) {
    const op = h.dispatch(path, { mode: 'navigate' });
    assert.equal(await (await op.response).text(), 'HTML novo'); await op.done();
  }
  assert.equal(h.events.writes, writes);
});
test('offline público retorna 503 explícito e não reutiliza HTML antigo', async () => {
  const h = harness({ fetchImpl: async () => { throw new Error('offline'); } });
  await h.seed('/cardapio.html', new Response('Pedido antigo'));
  const op = h.dispatch('/cardapio.html', { mode: 'navigate' });
  const response = await op.response;
  assert.equal(response.status, 503); assert.equal(response.headers.get('cache-control'), 'no-store');
  const body = await response.text();
  assert.match(body, /Sem conexão/); assert.match(body, /cardápio atualizado/);
  assert.match(body, /Não é possível iniciar um pedido offline/);
  assert.doesNotMatch(body, /Pedido antigo/);
});
test('erro HTTP de uma navegação pública não é mascarado', async () => {
  const h = harness({ fetchImpl: async () => new Response('temporário', { status: 500 }) });
  const op = h.dispatch('/', { mode: 'navigate' });
  assert.equal((await op.response).status, 500);
});
test('imagem pública é entregue e guardada após resposta válida', async () => {
  const h = harness();
  const op = h.dispatch('/assets/burgers/a.webp');
  assert.equal(await (await op.response).text(), 'new');
  await op.done();
  assert.equal(await (await h.cached('/assets/burgers/a.webp')).text(), 'new');
});
test('imagem em cache é exibida imediatamente e renovada em background', async () => {
  let release;
  const h = harness({ fetchImpl: () => new Promise((resolve) => { release = resolve; }) });
  await h.seed('/assets/a.webp', image('old'));
  const op = h.dispatch('/assets/a.webp');
  assert.equal(await (await op.response).text(), 'old');
  release(image('new'));
  await op.done();
  assert.equal(await (await h.cached('/assets/a.webp')).text(), 'new');
});
test('imagem pública disponível em cache continua acessível se a rede cair', async () => {
  const h = harness({ fetchImpl: async () => { throw new Error('offline'); } });
  await h.seed('/assets/a.webp', image('cached'));
  const op = h.dispatch('/assets/a.webp');
  assert.equal(await (await op.response).text(), 'cached'); await op.done();
});
test('sem rede nem imagem válida retorna 503, sem HTML disfarçado de imagem', async () => {
  const h = harness({ fetchImpl: async () => { throw new Error('offline'); } });
  const op = h.dispatch('/assets/a.webp');
  assert.equal((await op.response).status, 503); await op.done();
});
test('CSS e manifesto tentam a rede antes da cópia pública', async () => {
  const h = harness({ fetchImpl: async (req) => {
    const type = req.url.endsWith('.css') ? 'text/css' : 'application/manifest+json';
    return new Response('nova', { headers: { 'Content-Type': type, 'Cache-Control': 'public,max-age=600' } });
  } });
  await h.seed('/styles.css', new Response('antiga', { headers: { 'Content-Type': 'text/css' } }));
  await h.seed('/site.webmanifest', new Response('antiga', { headers: { 'Content-Type': 'application/manifest+json' } }));
  for (const path of ['/styles.css', '/site.webmanifest']) {
    const op = h.dispatch(path); assert.equal(await (await op.response).text(), 'nova'); await op.done();
    assert.equal(await (await h.cached(path)).text(), 'nova');
  }
});
test('CSS público pode usar fallback válido sem rede', async () => {
  const h = harness({ fetchImpl: async () => { throw new Error('offline'); } });
  await h.seed('/styles.css', new Response('cached', { headers: { 'Content-Type': 'text/css' } }));
  const op = h.dispatch('/styles.css'); assert.equal(await (await op.response).text(), 'cached'); await op.done();
});
test('respostas privadas ou que exigem revalidação não são gravadas', async () => {
  for (const control of ['no-store', 'private', 'public, no-cache', 'public,max-age=0,must-revalidate',
    'private="x"', 'public, s-maxage=0', 'max-age="0"', 'max-age=00']) {
    const h = harness({ fetchImpl: async () => image('network', { 'Cache-Control': control }) });
    const op = h.dispatch('/assets/a.webp');
    assert.equal(await (await op.response).text(), 'network'); await op.done();
    assert.equal(await h.cached('/assets/a.webp'), undefined, control);
  }
});
test('resposta HTML, parcial ou redirecionada nunca é gravada como imagem', async () => {
  const redirected = image('redirected');
  Object.defineProperty(redirected, 'redirected', { value: true });
  const responses = [
    new Response('<html>erro</html>', { headers: { 'Content-Type': 'text/html' } }),
    new Response('parcial', { status: 206, headers: { 'Content-Type': 'image/webp' } }),
    redirected, new Response('404', { status: 404 }),
    image('vary', { Vary: '*' }),
  ];
  for (const response of responses) {
    const h = harness({ fetchImpl: async () => response });
    const op = h.dispatch('/assets/a.webp'); await op.response; await op.done();
    assert.equal(await h.cached('/assets/a.webp'), undefined);
  }
});
test('renovação remove uma imagem antiga se a nova resposta não puder ser guardada', async () => {
  const h = harness({ fetchImpl: async () => image('private', { 'Cache-Control': 'private' }) });
  await h.seed('/assets/a.webp', image('old'));
  const op = h.dispatch('/assets/a.webp'); await op.response; await op.done();
  assert.equal(await h.cached('/assets/a.webp'), undefined);
});
test('falhas no armazenamento não impedem entrega online', async () => {
  const h = harness({ cacheError: true });
  const op = h.dispatch('/assets/a.webp');
  assert.equal(await (await op.response).text(), 'new'); await op.done();
});
test('não usa cache arbitrário de arquivo fora da lista de assets estáticos', () => {
  const h = harness();
  for (const path of ['/pedido/qr.png', '/data/customer.jpg', '/documento.png', '/assets/secreto.json']) {
    assert.equal(h.dispatch(path).response, undefined, path);
  }
});
