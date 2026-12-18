// Service Worker Sanka Burgers — cache restrito a conteúdo público estático.
// Navegações e JS nunca usam uma cópia guardada pelo Service Worker. Isso evita
// que um catálogo antigo ou um fluxo de pedidos antigo sobreviva a uma atualização.
const PUBLIC_CACHE = 'sanka-public-v6-20261217';
const SANKA_CACHE_PREFIXES = ['sanka-static-', 'sanka-images-', 'sanka-public-'];
const PUBLIC_PAGES = new Set(['/', '/index.html', '/cardapio.html']);
const ROOT_IMAGES = new Set([
  '/favicon.ico', '/favicon-48x48.png', '/favicon-96x96.png',
  '/apple-touch-icon.png', '/icon-192.png', '/icon-512.png',
]);

self.addEventListener('install', (event) => {
  // Não fazer pré-cache de HTML, JS ou de páginas operacionais.
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.allSettled(keys
        .filter((key) => key !== PUBLIC_CACHE &&
          SANKA_CACHE_PREFIXES.some((prefix) => key.startsWith(prefix)))
        .map((key) => caches.delete(key)));
    } catch {
      // Falhas do armazenamento não impedem o site de funcionar online.
    }
    await self.clients.claim();
  })());
});

function assetKind(url) {
  // URLs de campanha, query strings e requisições variáveis não entram no cache SW.
  if (url.search) return null;
  if (url.pathname === '/styles.css') return 'css';
  if (url.pathname === '/site.webmanifest') return 'manifest';
  const inPublicImages = /^(?:\/assets\/|\/icons\/|\/og\/)/.test(url.pathname);
  if (ROOT_IMAGES.has(url.pathname) ||
      (inPublicImages && /\.(?:webp|png|jpe?g|gif|svg|ico|avif)$/i.test(url.pathname))) {
    return 'image';
  }
  return null;
}

function requiresNetwork(control) {
  return /(?:^|,)\s*(?:private|no-store|no-cache|must-revalidate|(?:max-age|s-maxage)\s*=\s*"?0+"?)\s*(?:[,=]|$)/i.test(control || '');
}

function canStore(response, kind) {
  if (!response || response.status !== 200 || response.redirected ||
      ['opaque', 'opaqueredirect', 'error'].includes(response.type)) return false;
  const control = response.headers.get('cache-control') || '';
  // Não usar uma cópia SW quando a resposta exige privacidade/revalidação.
  if (requiresNetwork(control)) {
    return false;
  }
  if ((response.headers.get('vary') || '').split(',').some((v) => v.trim() === '*')) return false;
  const type = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (kind === 'image') return type.startsWith('image/');
  if (kind === 'css') return type === 'text/css';
  return kind === 'manifest' && ['application/manifest+json', 'application/json'].includes(type);
}

async function readPublicCache(request, kind) {
  try {
    const cache = await caches.open(PUBLIC_CACHE);
    const hit = await cache.match(request);
    return canStore(hit, kind) ? hit : null;
  } catch {
    return null;
  }
}

async function refreshPublicCache(request, response, kind) {
  try {
    // Clone antes de devolver a resposta original ao navegador.
    const copy = canStore(response, kind) ? response.clone() : null;
    const cache = await caches.open(PUBLIC_CACHE);
    if (copy) await cache.put(request, copy);
    else await cache.delete(request);
  } catch {
    // Cache é melhoria de desempenho, nunca pré-requisito para servir a rede.
  }
}

function publicOfflinePage() {
  return new Response(
    '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Sem conexão — Sanka Burgers</title></head>' +
    '<body style="font-family:system-ui,sans-serif;background:#0f0d0b;color:#f8f4f0;' +
    'margin:0;min-height:100vh;display:grid;place-items:center">' +
    '<main style="max-width:420px;padding:24px;text-align:center">' +
    '<h1>Sem conexão</h1><p>Conecte-se à internet para consultar o cardápio atualizado. ' +
    'Não é possível iniciar um pedido offline.</p>' +
    '<a href="/cardapio.html" style="color:#fb923c">Tentar novamente</a>' +
    '</main></body></html>',
    { status: 503, headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    } },
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // O site público permite apenas a tela offline, nunca um HTML anterior.
  // As demais navegações (inclusive operação e rastreamento) ficam com a rede.
  if (request.mode === 'navigate') {
    if (PUBLIC_PAGES.has(url.pathname)) {
      event.respondWith(fetch(request).catch(() => publicOfflinePage()));
    }
    return;
  }

  // Não interceptar pedidos, endpoints, JS, credenciais, ranges ou reloads.
  if (request.headers.has('authorization') || request.headers.has('range') ||
      ['no-store', 'reload', 'no-cache'].includes(request.cache) ||
      requiresNetwork(request.headers.get('cache-control'))) return;
  const kind = assetKind(url);
  if (!kind) return;

  const network = Promise.resolve().then(() => fetch(request));
  // Manter a renovação em background viva mesmo se a imagem já estiver no cache.
  event.waitUntil(network.then(
    (response) => refreshPublicCache(request, response, kind),
    () => undefined,
  ));

  event.respondWith((async () => {
    // Imagens públicas usam a cópia já disponível e são revalidadas em background.
    if (kind === 'image') {
      const hit = await readPublicCache(request, kind);
      if (hit) return hit;
    }
    try {
      return await network;
    } catch {
      // CSS e manifesto tentam rede primeiro; só assets públicos têm fallback.
      return await readPublicCache(request, kind) || new Response('', {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      });
    }
  })());
});
