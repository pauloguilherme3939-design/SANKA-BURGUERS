import { openDrawer } from './lib/drawer-focus.mjs'
// sections.jsx — Sanka Burgers
// Landing page de conversão · Mobile-first · v4

import { FoodPlaceholder } from './placeholders.jsx'
import { SANKA_BURGERS } from './data.jsx'
import { SANKA_CONFIG } from './lib/config.js'
import { SANKA_BRAND } from './lib/brand.js'

const { useState, useEffect, useRef } = React;

/* ── Ícones inline SVG ──────────────────────────────────────── */
function IcoWA() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}
function IcoPin() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
      <circle cx="12" cy="9" r="2.5"/>
    </svg>
  );
}
function IcoClock() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  );
}
function IcoPhone() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 .84h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 8.18a16 16 0 006.91 6.91l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
    </svg>
  );
}
function IcoIG() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
    </svg>
  );
}
function IcoArrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="2" y1="7" x2="12" y2="7"/><polyline points="8 3 12 7 8 11"/>
    </svg>
  );
}
function IcoMenu() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  );
}
function IcoX() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  );
}

// (16) 97406-9121 a partir de SANKA_BRAND.whatsapp
const WA_DISPLAY = SANKA_CONFIG.whatsapp.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
const MAPS_URL = SANKA_BRAND.address
  ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${SANKA_BRAND.streetAddress}, ${SANKA_BRAND.city} - ${SANKA_BRAND.state}, ${SANKA_BRAND.zipCode}`)
  : '';

function waLink(msg) {
  const num = SANKA_CONFIG.whatsapp;
  return msg
    ? 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg)
    : 'https://wa.me/' + num;
}

/* ── Destaques data ──────────────────────────────────────────── */
const FEATURED_CODES  = ['SK-L03', 'SK-L02', 'SK-L08', 'SK-L01', 'SK-L04', 'SK-L14'];
const FEATURED_CENTER = 'SK-L03';
const FEATURED_BADGE  = {
  'SK-L03': { text: '250 g · Provolone e mel', variant: 'badge-gold' },
  'SK-L02': { text: '250 g · Bacon',           variant: 'badge-hot'  },
  'SK-L08': { text: '250 g · Panceta',         variant: 'badge-hot'  },
  'SK-L01': { text: '250 g',                   variant: 'badge-hot'  },
  'SK-L04': { text: '250 g · Biquinho',        variant: 'badge-gold' },
  'SK-L14': { text: 'Patinho acebolado',       variant: 'badge-hot'  },
};

/* ── Clube benefícios ────────────────────────────────────────── */
const CLUBE_BENEFITS = [
  { icon: '🎰', title: 'Gire a roleta', desc: 'Cada pedido vale um giro. Pode sair desconto de até 25%, porção grátis, bebida ou frete na casa.' },
  { icon: '🔥', title: 'Streak de pedidos', desc: 'Pediu dias seguidos? Sobe de nível — de Iniciante a Lendário. Cada nível libera prêmios exclusivos.' },
  { icon: '🏆', title: 'Campanhas especiais', desc: 'Membros participam de promoções que não aparecem no cardápio normal. Lançamentos, aniversários, ofertas surpresa.' },
];

/* ── Reviews ─────────────────────────────────────────────────── */
const REVIEWS = [
  { text: "Melhor lanche prensado que comi em Rio Claro. O X Panceta chega pesado mesmo.", name: "Mariana S.", meta: "Cliente · Inauguração", stars: 5 },
  { text: "Pedi uma vez e virei viciado. Tamanho de verdade, queijo derretendo em tudo.", name: "Diego R.", meta: "Cliente · Inauguração", stars: 5 },
  { text: "X Provolone ao Mel é absurdo. Chega quente, prensado e bem recheado.", name: "Camila A.", meta: "Cliente · Inauguração", stars: 5 },
];

/* ── Como funciona ───────────────────────────────────────────── */
const HOW_STEPS = [
  { num: "01", title: "Escolha seu lanche", desc: "São 14 lanches no cardápio de lançamento, além de porções e refrigerantes." },
  { num: "02", title: "Envie pelo WhatsApp", desc: "Monte o pedido no site. Depois que ele for salvo, o WhatsApp abre com todos os itens e o código de rastreio." },
  { num: "03", title: "Confirme com a Sanka", desc: "Nossa equipe confirma disponibilidade, taxa de entrega e detalhes diretamente pelo WhatsApp." },
];

/* ── Oferta Relâmpago: helpers ───────────────────────────────── */
const OFERTA_CODES = ['SB-004','SB-007','SB-012','SB-003','SB-009','SB-015','SB-001'];
function getSpHour() { return ((new Date().getUTCHours() - 3 + 24) % 24); }
function getSpDow()  { const h = new Date().getUTCHours(); const d = new Date().getUTCDay(); return h < 3 ? (d - 1 + 7) % 7 : d; }
function isOfertaAtiva() { const h = getSpHour(); return h >= 19 && h < 22; }
function getOfertaTargetTs(spH) {
  const t = new Date(); t.setUTCHours((spH + 3) % 24, 0, 0, 0);
  if (t.getTime() <= Date.now()) t.setUTCDate(t.getUTCDate() + 1);
  return t.getTime();
}
function useOfertaCountdown(targetTs) {
  const [ms, setMs] = useState(Math.max(0, targetTs - Date.now()));
  useEffect(() => { const iv = setInterval(() => setMs(Math.max(0, targetTs - Date.now())), 1000); return () => clearInterval(iv); }, [targetTs]);
  const s = Math.floor(ms / 1000); const pad = n => String(n).padStart(2, '0');
  return { hh: pad(Math.floor(s / 3600)), mm: pad(Math.floor((s % 3600) / 60)), ss: pad(s % 60) };
}

/* ── Animated counter hook ───────────────────────────────────── */
function useCounter(target, active, duration) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    const start = Date.now();
    let raf;
    function tick() {
      const p = Math.min((Date.now() - start) / duration, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(e * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target, duration]);
  return val;
}

/* ═══════════════════════════════════════════════════════════════
   1. NAVEGAÇÃO
═══════════════════════════════════════════════════════════════ */
function Nav() {
  const [scrolled,  setScrolled]  = useState(false);
  const [menuOpen,  setMenuOpen]  = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', h, { passive: true });
    h();
    return () => window.removeEventListener('scroll', h);
  }, []);

  const trigger = useRef(null);
  const drawer = useRef(null);
  const close = React.useCallback(() => setMenuOpen(false), []);
  React.useLayoutEffect(() => {
    if (menuOpen) return openDrawer(drawer.current, trigger.current, close);
  }, [menuOpen, close]);
  const WA = waLink('Olá! Quero fazer um pedido. 🍔');

  return (
    <>
      <nav className={`nav${scrolled ? ' scrolled' : ''}`} aria-label="Navegação principal">
        <div className="wrap nav-inner">
          <a href="#" className="nav-logo" aria-label="Sanka Burgers — início">
            <div className="nav-logo-mark" aria-hidden="true">S</div>
            <div className="nav-logo-name">SANKA<b>.</b></div>
          </a>

          <div className="nav-links" role="list">
            <a href="cardapio.html"   role="listitem">Cardápio</a>
            {SANKA_BRAND.isMeatStoryActive && <a href="nossa-carne.html" role="listitem">Nossa Carne</a>}
            <a href="#como-funciona"  role="listitem">Como Pedir</a>
            {SANKA_BRAND.isClubActive && <a href="#clube" role="listitem">Clube Sanka</a>}
          </div>

          <div className="nav-right-group">
            <a href="cardapio.html" className="btn btn-primary btn-sm" onClick={() => window.SankaAnalytics?.viewCardapio('nav_order')}>
              <span className="nav-cta-label">PEDIR</span>
            </a>
            <button
              ref={trigger}
              className="nav-hamburger"
              onClick={() => setMenuOpen(v => !v)}
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuOpen}
              aria-controls="nav-drawer"
            >
              {menuOpen ? <IcoX /> : <IcoMenu />}
            </button>
          </div>
        </div>
      </nav>

      <div
        className={`nav-drawer-overlay${menuOpen ? ' is-open' : ''}`}
        onClick={close}
        aria-hidden="true"
      />

      <aside
        id="nav-drawer"
        ref={drawer}
        tabIndex={-1}
        inert={menuOpen ? undefined : ''}
        aria-hidden={!menuOpen}
        className={`nav-drawer${menuOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-label="Menu de navegação"
        aria-modal={menuOpen || undefined}
      >
        <div className="nav-drawer-head">
          <span className="nav-logo-name" style={{ fontSize: 22 }}>SANKA<b style={{ color: 'var(--fire)' }}>.</b></span>
          <button className="nav-drawer-close" onClick={close} aria-label="Fechar menu"><IcoX /></button>
        </div>
        <nav className="nav-drawer-links" aria-label="Links do menu">
          <a href="cardapio.html"    onClick={close}>Cardápio</a>
          {SANKA_BRAND.isMeatStoryActive && <a href="nossa-carne.html" onClick={close}>Nossa Carne</a>}
          <a href="#como-funciona"   onClick={close}>Como Pedir</a>
          <a href="#localizacao"     onClick={close}>Localização</a>
          {SANKA_BRAND.isClubActive && <a href="#clube" onClick={close}>Clube Sanka</a>}
          <a href="admin-pedidos.html" onClick={close} className="nav-drawer-admin">Administração</a>
        </nav>
        <div style={{ padding: '0 24px 32px' }}>
          <a href="cardapio.html" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={close}>
            MONTAR PEDIDO
          </a>
        </div>
      </aside>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   2. HERO
═══════════════════════════════════════════════════════════════ */
function Hero() {
  const bgRef = useRef(null);
  const WA    = waLink('Olá! Quero fazer um pedido. 🍔');

  // Subtítulo único em todas as variantes: a frase de posicionamento
  const HERO_SUB = <><span>{SANKA_BRAND.positioningLine} </span><strong>Pão selado na chapa, recheio generoso e maionese caseira.</strong></>;
  const _HERO_VARIANTS = {
    A: {
      title:    <><span>O LANCHÃO PRENSADO</span><br /><span className="accent">QUE CHEGOU PESADO.</span></>,
      sub:      HERO_SUB,
    },
    B: {
      title:    <><span>FOME DE RESPEITO?</span><br /><span className="accent">A SANKA RESOLVE.</span></>,
      sub:      HERO_SUB,
    },
    C: {
      title:    <><span>RIO CLARO TEM</span><br /><span className="accent">UM NOVO LANCHÃO.</span></>,
      sub:      HERO_SUB,
    },
  };
  const heroContent = _HERO_VARIANTS[SANKA_BRAND.heroVariant] || _HERO_VARIANTS.A;

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    if (reduced || mobile) return undefined;
    let frame = null;
    const onScroll = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        if (bgRef.current) bgRef.current.style.transform = `scale(1.06) translateY(${window.scrollY * 0.18}px)`;
        frame = null;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header className="hero" id="hero">
      <div className="hero-bg" aria-hidden="true" ref={bgRef}>
        <FoodPlaceholder
          label="Hero"
          sub="X PROVOLONE AO MEL"
          tags="cheeseburger,burger,food,dark"
          mood={2}
          seed={42}
          src="/assets/burgers/sb-004.png"
          eager
          priority
        />
      </div>
      <div className="hero-overlay" aria-hidden="true" />

      <div className="wrap hero-content">
        <div className="hero-eyebrow">
          <span className="dot" aria-hidden="true" />
          Rio Claro/SP · Estilo São Carlos · Prensado na chapa
          {SANKA_BRAND.deliveryTimeText && <> · Tempo médio de entrega: {SANKA_BRAND.deliveryTimeText}</>}
        </div>

        <h1>{heroContent.title}</h1>

        <p className="hero-sub">{heroContent.sub}</p>

        <div className="hero-ctas">
          <a
            href="cardapio.html"
            className="btn btn-primary btn-lg"
            onClick={() => window.SankaAnalytics?.viewCardapio('hero_order')}
          >
            MONTAR PEDIDO <IcoArrow />
          </a>
          <a
            href={WA}
            className="btn btn-outline btn-lg"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => window.SankaAnalytics?.waClick('hero_help')}
          >
            <IcoWA /> FALAR NO WHATSAPP
          </a>
          {SANKA_BRAND.isClubActive && (
            <a
              href="clube.html"
              className="btn btn-ghost btn-lg"
              onClick={() => window.SankaAnalytics?.clubSignup('hero')}
            >
              CLUBE SANKA →
            </a>
          )}
        </div>

        {SANKA_BRAND.isLaunchCouponActive && (
          <div className="hero-coupon-badge" aria-label="Cupom de lançamento SANKA10">
            <span className="hero-coupon-label">Cupom de lançamento:</span>
            <span className="hero-coupon-code">{SANKA_BRAND.launchCoupon}</span>
            <span className="hero-coupon-discount">{SANKA_BRAND.launchCouponLabel}</span>
          </div>
        )}

        <div className="hero-proof" aria-label="Estatísticas">
          {SANKA_BRAND.isGoogleRatingActive && (
            <div className="hero-proof-item">
              <span className="val">★ 4.9</span>
              <span className="lbl">Google · iFood</span>
            </div>
          )}
          <div className="hero-proof-item">
            <span className="val">14</span>
            <span className="lbl">Lanches no lançamento</span>
          </div>
          {SANKA_BRAND.isLaunched ? (
            <div className="hero-proof-item">
              <span className="val">+4 mil</span>
              <span className="lbl">Pedidos/mês</span>
            </div>
          ) : (
            <div className="hero-proof-item">
              <span className="val">Em breve</span>
              <span className="lbl">Inaugurando em Rio Claro</span>
            </div>
          )}
          <div className="hero-proof-item">
            <span className="val">250 g</span>
            <span className="lbl">Nos burgers artesanais</span>
          </div>
        </div>
      </div>

      <div className="scroll-indicator" aria-hidden="true">
        <div className="scroll-dot" />
      </div>
    </header>
  );
}

/* ═══════════════════════════════════════════════════════════════
   3. OS MAIS PESADOS — Destaques do cardápio
═══════════════════════════════════════════════════════════════ */
function Destaques() {
  const items = FEATURED_CODES
    .map(code => SANKA_BURGERS.find(b => b.code === code))
    .filter(Boolean);

  return (
    <section className="section" id="cardapio" aria-labelledby="dest-title">
      <div className="wrap">
        <div className="featured-head">
          <div>
            <div className="eyebrow">Cardápio em destaque</div>
            <h2 id="dest-title" className="section-title">
              Os mais pesados<br /><em>da Sanka.</em>
            </h2>
          </div>
          <a href="cardapio.html" className="btn btn-outline" style={{ alignSelf: 'flex-end' }}>
            Cardápio Completo <IcoArrow />
          </a>
        </div>

        <div className="featured-grid">
          {items.map((burger, idx) => {
            const isCenter  = burger.code === FEATURED_CENTER;
            const badgeInfo = FEATURED_BADGE[burger.code];
            const waMsg     = `Olá! Quero pedir o ${burger.name} (${burger.code}). 🍔`;
            return (
              <article
                key={burger.code}
                className={`fcard${isCenter ? ' is-featured' : ''}`}
                data-reveal
                data-delay={String((idx % 3) + 1)}
              >
                <div className="fcard-media">
                  <FoodPlaceholder
                    label={burger.name}
                    tags={burger.tags}
                    mood={idx + 1}
                    seed={100 + idx}
                    src={burger.src}
                    eager={idx < 3}
                    priority={idx < 3}
                  />
                  <div className="fcard-badges" aria-hidden="true">
                    {badgeInfo && <span className={`badge ${badgeInfo.variant}`}>{badgeInfo.text}</span>}
                    <span style={{ fontFamily: 'var(--f-m)', fontSize: 10, color: 'var(--ink-mute)', background: 'rgba(10,10,10,0.7)', padding: '4px 8px', borderRadius: 6, backdropFilter: 'blur(8px)', letterSpacing: '0.14em' }}>
                      {burger.code}
                    </span>
                  </div>
                </div>

                <div className="fcard-body">
                  <h3>{burger.name}</h3>
                  {SANKA_BRAND.sauceInAllBurgers === true && <span className="sauce-seal">com {SANKA_BRAND.signatureSauceName.toLowerCase()}</span>}
                  <p>{burger.desc}</p>
                  <div className="fcard-foot">
                    <div className="fcard-price" aria-label={`R$ ${burger.price.toFixed(2).replace('.', ',')}`}>
                      <span className="cur">R$</span>
                      {burger.price.toFixed(2).replace('.', ',')}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <a href={`cardapio.html#${burger.code.toLowerCase()}`} className="add-btn" aria-label={`Ver ${burger.name} no cardápio`}>
                        Ver <IcoArrow />
                      </a>
                      <a
                        href={waLink(waMsg)}
                        className="add-btn add-btn-wa"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Pedir ${burger.name} pelo WhatsApp`}
                        style={{ background: '#16A34A', color: '#fff', borderColor: '#16A34A' }}
                      >
                        <IcoWA />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div style={{ textAlign: 'center', marginTop: 32 }} data-reveal>
          <a
            href="cardapio.html"
            className="btn btn-primary btn-lg"
            onClick={() => window.SankaAnalytics?.viewCardapio('destaques')}
          >
            Ver todos os 14 lanches <IcoArrow />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   4. NÃO É LANCHE PEQUENO. É SANKA.
═══════════════════════════════════════════════════════════════ */
/* O que é o lanche de São Carlos? — identidade da marca (lib/brand.js → styleFacts) */
function EstiloSaoCarlos() {
  return (
    <section className="prova" id="estilo-sao-carlos" aria-labelledby="prova-title">
      <div className="wrap">
        <div style={{ textAlign: 'center', marginBottom: 40 }} data-reveal>
          <div className="eyebrow">{SANKA_BRAND.positioning}</div>
          <h2 id="prova-title" className="section-title">
            O que é o lanche<br /><em>de São Carlos?</em>
          </h2>
          <p className="section-sub" style={{ maxWidth: 560, margin: '12px auto 0' }}>
            Em São Carlos, o lanche prensado é tradição de balcão: comum lá e raro em outras cidades.
            A Sanka trouxe pra Rio Claro.
          </p>
        </div>

        <div className="prova-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
          {SANKA_BRAND.styleFacts.map((d, i) => (
            <div key={d.title} className="prova-item" data-reveal data-delay={String(i + 1)}>
              <div className="prova-num" style={{ fontSize: 40, lineHeight: 1, marginBottom: 12 }} aria-hidden="true">{d.icon}</div>
              <h3>{d.title}</h3>
              <p>{d.desc}</p>
            </div>
          ))}
        </div>

        {SANKA_BRAND.isMeatStoryActive && (
          <div style={{ textAlign: 'center', marginTop: 40 }} data-reveal>
            <a href="nossa-carne.html" className="btn btn-outline btn-sm">Entender o estilo</a>
          </div>
        )}
      </div>
    </section>
  );
}
// Nome antigo mantido como alias
const ProvaArtesanal = EstiloSaoCarlos;

/* Maionese caseira — o diferencial que o povo mais ama */
function MaioneseCaseira() {
  return (
    <section className="section maionese" aria-labelledby="maionese-title">
      <div className="wrap">
        <div className="maionese-inner" data-reveal>
          {/* FOTO: trocar por foto real da maionese quando o Paulo mandar */}
          <div className="maionese-visual" aria-hidden="true">
            <span className="maionese-visual-top">Feita aqui</span>
            <span className="maionese-visual-word">MAIONESE</span>
            <span className="maionese-visual-word maionese-visual-word--fire">CASEIRA</span>
            <span className="maionese-visual-top">Sanka Burgers</span>
          </div>

          <div className="maionese-text">
            <div className="eyebrow">A queridinha</div>
            <h2 id="maionese-title" className="section-title">
              Vem pela maionese.<br /><em>Fica pelo lanche.</em>
            </h2>
            <p className="section-sub" style={{ marginBottom: 32 }}>
              {SANKA_BRAND.signatureSauceName}, feita aqui na Sanka, como manda a tradição do lanche de São Carlos.
            </p>
            <a
              href="cardapio.html"
              className="btn btn-primary btn-lg"
              onClick={() => window.SankaAnalytics?.viewCardapio('maionese')}
            >
              PEDIR AGORA <IcoArrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   5. MONTE SEU BURGER — CTA banner
═══════════════════════════════════════════════════════════════ */
function MonteBanner() {
  const WA = waLink('Olá! Quero montar um burger personalizado. 🍔');
  return (
    <section className="monte-banner" aria-label="Monte seu burger">
      <div className="wrap">
        <div className="monte-inner" data-reveal>
          <div className="monte-text">
            <div className="eyebrow">Personalize</div>
            <h2 className="section-title" style={{ color: '#fff' }}>
              MONTE<br /><em>SEU BURGER</em>
            </h2>
            <p style={{ color: 'rgba(245,239,230,0.65)', fontSize: 15, lineHeight: 1.65, maxWidth: 400 }}>
              Escolha a carne, o queijo, o molho, os adicionais.
              Do seu jeito. Na hora. Sem limite de criatividade.
            </p>
          </div>
          <a
            href={WA}
            className="btn btn-primary btn-lg"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => window.SankaAnalytics?.waClick('monte_banner')}
          >
            <IcoWA /> PEDIR AGORA
          </a>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   6. OFERTA RELÂMPAGO — 19h–22h SP, rotação semanal, countdown
═══════════════════════════════════════════════════════════════ */
function OfertaDia() {
  const [ativa,     setAtiva]     = useState(() => isOfertaAtiva());
  const [targetTs,  setTargetTs]  = useState(() => getOfertaTargetTs(isOfertaAtiva() ? 22 : 19));
  const cd = useOfertaCountdown(targetTs);

  useEffect(() => {
    function tick() {
      const a = isOfertaAtiva();
      setAtiva(a);
      setTargetTs(getOfertaTargetTs(a ? 22 : 19));
    }
    const iv = setInterval(tick, 30000);
    return () => clearInterval(iv);
  }, []);

  if (!ativa) return null;

  const burger = SANKA_BURGERS.find(b => b.code === OFERTA_CODES[getSpDow()]);
  if (!burger) return null;

  const salePrice = (burger.price * 0.75).toFixed(2).replace('.', ',');
  const origPrice = burger.price.toFixed(2).replace('.', ',');

  function handlePedir() {
    window.SankaAnalytics?.waClick('oferta_relampago');
    const msg = `Olá! Quero aproveitar a oferta relâmpago! 🍔🔥\n\n*${burger.name}* por R$ ${salePrice} (25% off, só até 22h)`;
    window.open(waLink(msg), '_blank', 'noopener');
  }

  return (
    <section className="section oferta-sec" aria-label="Oferta relâmpago" aria-live="polite">
      <div className="wrap">
        <div className="oferta-inner" data-reveal>
          <div className="oferta-label-wrap">
            <span className="oferta-label">OFERTA RELÂMPAGO</span>
          </div>
          <div className="oferta-grid">
            <div className="oferta-img">
              <FoodPlaceholder src={burger.src} label={burger.name} tags={burger.tags} />
            </div>
            <div className="oferta-content">
              <div className="eyebrow">Só hoje · Das 19h às 22h</div>
              <h2 className="section-title" style={{ marginBottom: 10 }}>{burger.name}</h2>
              <div className="oferta-prices">
                <span className="oferta-orig-price">R$ {origPrice}</span>
                <span className="oferta-sale-price">R$ {salePrice}</span>
              </div>
              <p className="oferta-timer-label">Termina em</p>
              <div className="oferta-countdown" aria-label={`Faltam ${cd.hh}h ${cd.mm}m ${cd.ss}s`}>
                {[{v:cd.hh,u:'h'},{v:cd.mm,u:'m'},{v:cd.ss,u:'s'}].map((item,i,arr)=>(
                  <React.Fragment key={item.u}>
                    <div className="oferta-countdown-block">
                      <span className="oferta-countdown-num" aria-live="off">{item.v}</span>
                      <span className="oferta-countdown-unit">{item.u}</span>
                    </div>
                    {i < arr.length-1 && <span className="oferta-countdown-sep" aria-hidden="true">:</span>}
                  </React.Fragment>
                ))}
              </div>
              <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:24}}>
                <button className="btn btn-primary btn-lg" onClick={handlePedir}>
                  <IcoWA /> QUERO ESSA OFERTA
                </button>
                <a href="oferta.html" className="btn btn-outline btn-sm" style={{alignSelf:'center'}}>
                  Ver página completa
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   7. COMO PEDIR
═══════════════════════════════════════════════════════════════ */
function HowItWorks() {
  const WA = waLink('Olá! Quero fazer um pedido. 🍔');
  return (
    <section className="section how" id="como-funciona" aria-labelledby="how-title">
      <div className="wrap">
        <div data-reveal>
          <div className="eyebrow">Como pedir</div>
          <h2 id="how-title" className="section-title">
            Simples. Rápido.<br /><em>Sem complicação.</em>
          </h2>
          <p className="section-sub" style={{ maxWidth: 480, marginBottom: 0 }}>
            Sem complicação. Você escolhe, manda o pedido e a Sanka prepara.
          </p>
        </div>

        <div className="how-steps" role="list">
          {HOW_STEPS.map((step, i) => (
            <div key={step.num} className="how-step" role="listitem" data-reveal data-delay={String(i + 1)}>
              <div className="how-num" aria-hidden="true">{step.num}</div>
              <div className="how-body">
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="order-channels" data-reveal aria-label="Canais de pedido da Sanka Burgers">
          <div className="order-channel order-channel--direct">
            <span className="order-channel-kicker">Melhor canal direto</span>
            <h3>Site + WhatsApp</h3>
            <p>Monte o carrinho no site e confirme com a Sanka. Os preços deste canal não incorporam a taxa do marketplace.</p>
          </div>
          <div className="order-channel">
            <span className="order-channel-kicker">Canal confirmado</span>
            <h3>iFood</h3>
            <p>Para quem prefere a conveniência do aplicativo. O link oficial aparecerá aqui assim que for informado.</p>
          </div>
        </div>

        <div className="how-cta" data-reveal>
          <a
            href="cardapio.html"
            className="btn btn-primary btn-lg"
            onClick={() => window.SankaAnalytics?.viewCardapio('how_it_works')}
          >
            MONTAR PEDIDO <IcoArrow />
          </a>
          <a
            href={WA}
            className="btn btn-outline btn-lg"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => window.SankaAnalytics?.waClick('how_it_works_help')}
          >
            <IcoWA /> FALAR COM A SANKA
          </a>
          {SANKA_BRAND.isIfoodActive && SANKA_BRAND.ifoodUrl && (
            <a
              href={SANKA_BRAND.ifoodUrl}
              className="btn btn-outline btn-lg"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => window.SankaAnalytics?.ifoodClick('how_it_works')}
            >
              iFood →
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   8. CUPOM DE INAUGURAÇÃO
═══════════════════════════════════════════════════════════════ */
function LaunchCoupon() {
  const [copied, setCopied] = useState(false);
  const code = SANKA_BRAND.launchCoupon;
  const WA   = waLink(SANKA_BRAND.launchCouponWAMsg);

  function handleCopy() {
    window.SankaAnalytics?.couponClick(code);
    try {
      navigator.clipboard.writeText(code).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  if (SANKA_BRAND.isLaunched) return null;

  return (
    <section className="section" aria-label="Cupom de lançamento" style={{ background: 'var(--surface-2, #1a1410)' }}>
      <div className="wrap" style={{ textAlign: 'center' }}>
        <div data-reveal>
          <div className="eyebrow">Cupom de primeira compra</div>
          <h2 className="section-title" style={{ marginBottom: 12 }}>
            GUARDE SEU CUPOM<br /><em>DE PRIMEIRA COMPRA.</em>
          </h2>
          <p className="section-sub" style={{ maxWidth: 480, margin: '0 auto 32px' }}>
            Estamos preparando a chapa. Enquanto isso, garanta {SANKA_BRAND.launchCouponLabel} para experimentar a Sanka.
          </p>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 0, background: 'rgba(234,88,12,0.12)', border: '1.5px dashed var(--fire)', borderRadius: 12, overflow: 'hidden', marginBottom: 28 }}>
            <span style={{ fontFamily: 'var(--f-h)', fontSize: 28, letterSpacing: '0.12em', color: 'var(--fire)', padding: '16px 24px' }}>
              {code}
            </span>
            <button
              onClick={handleCopy}
              style={{ background: copied ? 'var(--fire)' : 'transparent', color: copied ? '#fff' : 'var(--fire)', border: 'none', borderLeft: '1.5px dashed var(--fire)', padding: '16px 20px', cursor: 'pointer', fontFamily: 'var(--f-m)', fontSize: 12, letterSpacing: '0.1em', transition: 'background 0.2s', whiteSpace: 'nowrap' }}
              aria-label={copied ? 'Cupom copiado' : 'Copiar cupom'}
            >
              {copied ? 'COPIADO ✓' : 'COPIAR'}
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <a
              href={WA}
              className="btn btn-primary btn-lg"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => window.SankaAnalytics?.waClick('launch_coupon')}
            >
              <IcoWA /> QUERO MEU CUPOM NO WHATSAPP
            </a>
            <a href="clube.html" className="btn btn-outline btn-lg">
              Ver mais vantagens
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   9. CLUBE SANKA — CTA com benefícios
═══════════════════════════════════════════════════════════════ */
function ClubeCTA() {
  const WA = waLink('Quero entrar no Clube Sanka! 🏆');
  return (
    <section className="clube-cta section" id="clube" aria-labelledby="clube-title">
      <div className="wrap">
        <div style={{ textAlign: 'center', marginBottom: 48 }} data-reveal>
          <div className="eyebrow">Programa de fidelidade</div>
          <h2 id="clube-title" className="section-title">
            CLUBE<br /><em>SANKA.</em>
          </h2>
          <p className="section-sub" style={{ maxWidth: 480, margin: '12px auto 0' }}>
            Quanto mais você pede, mais vantagem você ganha.
            Gire a roleta todo dia e ganhe descontos, brindes e frete grátis.
          </p>
        </div>

        <div className="clube-benefits-grid" data-reveal>
          {CLUBE_BENEFITS.map((b, i) => (
            <div key={b.title} className="clube-benefit-card" data-delay={String(i + 1)}>
              <div className="clube-benefit-icon">{b.icon}</div>
              <h3 className="clube-benefit-title">{b.title}</h3>
              <p className="clube-benefit-desc">{b.desc}</p>
            </div>
          ))}
        </div>

        <div className="clube-cta-inner" data-reveal style={{ marginTop: 48 }}>
          <div className="clube-cta-badge" aria-hidden="true">
            <div className="clube-badge-ring">
              <span className="clube-badge-s">S</span>
              <span className="clube-badge-label">CLUBE SANKA</span>
            </div>
          </div>
          <div className="clube-cta-text">
            <p className="section-sub" style={{ marginBottom: 24 }}>
              Gratuito. Sem mensalidade. Sem ponto que expira.
              Cada pedido vale um giro na roleta.
            </p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <a
                href="clube.html"
                className="btn btn-primary btn-lg"
                onClick={() => window.SankaAnalytics?.clubSignup('clube_cta')}
              >
                ENTRAR NO CLUBE SANKA
              </a>
              <a
                href={WA}
                className="btn btn-outline btn-lg"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => window.SankaAnalytics?.waClick('clube_cta')}
              >
                <IcoWA /> Pelo WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   10. NOSSA CARNE — teaser banner
═══════════════════════════════════════════════════════════════ */
function NossaCarneTeaser() {
  const burger = SANKA_BURGERS.find(b => b.code === 'SK-L08');
  return (
    <section className="carne-teaser" aria-label="Nossa carne">
      <div className="wrap">
        <div className="carne-teaser-inner" data-reveal>
          <div className="carne-teaser-img" aria-hidden="true">
            {burger && (
              <FoodPlaceholder
                src={burger.src}
                label={burger.name}
                tags={burger.tags}
              />
            )}
          </div>
          <div className="carne-teaser-text">
            <div className="eyebrow">Nossa obsessão</div>
            <h2 className="section-title">
              A CARNE<br /><em>IMPORTA.</em>
            </h2>
            <p className="section-sub" style={{ marginBottom: 32 }}>
              Enquanto outros usam hambúrguer de pacote, nós compramos o corte inteiro,
              moemos na casa e formamos o blend na hora. Isso muda tudo.
            </p>
            <a href="nossa-carne.html" className="btn btn-outline">
              Entender o diferencial <IcoArrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   11. FEITO PARA RIO CLARO SENTIR FOME — anchor local
═══════════════════════════════════════════════════════════════ */
function LocalBrand() {
  return (
    <section className="section local-brand" aria-labelledby="local-title">
      <div className="wrap">
        <div className="local-brand-inner" data-reveal>
          <div>
            <div className="eyebrow">Rio Claro · SP</div>
            <h2 id="local-title" className="section-title">
              Feito para Rio Claro<br /><em>sentir fome.</em>
            </h2>
            <p className="section-sub" style={{ maxWidth: 560, marginBottom: 32 }}>
              A Sanka nasceu para trazer uma pegada diferente: lanche grande, prensado, direto ao ponto e com cara de interior.
              Nada de lanchinho pequeno de vitrine.
            </p>
            <div className="local-badges">
              <span className="local-badge">📍 Rio Claro/SP</span>
              <span className="local-badge">🔥 Estilo São Carlos</span>
              <span className="local-badge">🍔 Grande de verdade</span>
              <span className="local-badge">💬 Pede no WhatsApp</span>
              {SANKA_BRAND.isLaunchCouponActive && <span className="local-badge">🎉 Cupom: {SANKA_BRAND.launchCoupon}</span>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   12. DEPOIMENTOS
═══════════════════════════════════════════════════════════════ */
function Reviews() {
  return (
    <section className="section" aria-labelledby="reviews-title">
      <div className="wrap">
        <div data-reveal>
          <div className="eyebrow">Quem já provou</div>
          <h2 id="reviews-title" className="section-title">
            Não somos nós<br /><em>que falamos.</em>
          </h2>
          {SANKA_BRAND.isGoogleRatingActive && (
            <p className="section-sub" style={{ marginBottom: 0 }}>
              Mais de 4.000 pedidos/mês. Avaliação 4.9 no Google e iFood.
            </p>
          )}
        </div>

        <div className="reviews-grid">
          {REVIEWS.map((r, i) => (
            <article key={i} className="review-card" data-reveal data-delay={String(i + 1)}>
              <div className="review-stars" aria-label={`${r.stars} de 5 estrelas`}>
                {'★'.repeat(r.stars)}
              </div>
              <blockquote className="review-text">"{r.text}"</blockquote>
              <footer className="review-footer">
                <div className="review-avatar" aria-hidden="true">{r.name[0]}</div>
                <div>
                  <div className="review-name">{r.name}</div>
                  <div className="review-meta">{r.meta}</div>
                </div>
              </footer>
            </article>
          ))}
        </div>

        {!SANKA_BRAND.isGoogleRatingActive && SANKA_BRAND.googleMapsUrl && (
          <div data-reveal style={{ marginTop: 40, textAlign: 'center', padding: '28px 24px', background: 'rgba(234,88,12,0.06)', border: '1px solid rgba(234,88,12,0.18)', borderRadius: 16 }}>
            <p style={{ fontFamily: 'var(--f-h)', fontSize: 18, color: 'var(--ink)', marginBottom: 8 }}>
              Provou a Sanka?
            </p>
            <p style={{ color: 'var(--ink-mute)', fontSize: 14, marginBottom: 20 }}>
              Sua avaliação ajuda outros moradores de Rio Claro a descobrir o lanchão. Leva 30 segundos.
            </p>
            <a
              href={SANKA_BRAND.googleMapsUrl}
              className="btn btn-outline btn-sm"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => window.SankaAnalytics?.seoCta('home', 'avaliar_google')}
            >
              ★ Avaliar no Google
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   13. LOCALIZAÇÃO & HORÁRIO
═══════════════════════════════════════════════════════════════ */
function Location() {
  return (
    <section className="section location" id="localizacao" aria-labelledby="location-title">
      <div className="wrap">
        <div data-reveal>
          <div className="eyebrow">Onde estamos</div>
          <h2 id="location-title" className="section-title">
            Vem até nós<br /><em>ou a gente vai até você.</em>
          </h2>
        </div>

        <div className="location-grid">
          <div className="location-map" data-reveal>
            <div className="location-map-placeholder">
              <IcoPin />
              {MAPS_URL ? (
                <>
                  <span>{SANKA_BRAND.address}</span>
                  <a
                    href={MAPS_URL}
                    className="btn btn-outline btn-sm"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => window.SankaAnalytics?.seoCta('home', 'ver_no_mapa')}
                  >
                    Ver no mapa
                  </a>
                </>
              ) : (
                <>
                  <strong>Mapa em breve</strong>
                  <span>Rio Claro / SP</span>
                </>
              )}
            </div>
          </div>

          <div className="location-info" data-reveal data-delay="2">
            {SANKA_BRAND.address ? (
              <div className="info-block">
                <div className="info-label"><IcoPin /> Endereço</div>
                <div className="info-value">
                  {SANKA_BRAND.address}<br />
                  {SANKA_BRAND.serviceArea}
                </div>
              </div>
            ) : (
              <div className="info-block">
                <div className="info-label"><IcoPin /> Localização</div>
                <div className="info-value">{SANKA_BRAND.serviceArea}</div>
                <p className="info-sub">Endereço completo em breve.</p>
              </div>
            )}

            <div className="info-block">
              <div className="info-label"><IcoClock /> Horário</div>
              <div className="hours-grid" aria-label={`Horário de funcionamento no fuso ${SANKA_BRAND.timeZone}`}>
                {SANKA_BRAND.openingHoursSchedule.map(({ day, hours, closed }) => (
                  <React.Fragment key={day}>
                    <span className="hours-day">{day}</span>
                    <span className={`hours-time${closed ? ' hours-closed' : ''}`}>{hours}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="info-block">
              <div className="info-label"><IcoPhone /> WhatsApp</div>
              <div className="info-value">
                <a href={waLink()} target="_blank" rel="noopener noreferrer" onClick={() => window.SankaAnalytics?.waClick('location_phone')}>
                  {WA_DISPLAY}
                </a>
              </div>
              {SANKA_BRAND.isIfoodAnnounced && (
                <p className="info-sub">Atendimento pelo iFood confirmado; link oficial em breve.</p>
              )}
            </div>

            <a
              href={waLink('Olá! Quero pedir delivery. 🍔')}
              className="btn btn-primary"
              target="_blank"
              rel="noopener noreferrer"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => window.SankaAnalytics?.waClick('location')}
            >
              <IcoWA /> PEDIR DELIVERY
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   14. FAQ — SEO local + conversão
═══════════════════════════════════════════════════════════════ */
const FAQ_ITEMS = [
  { q: 'O que é o lanche estilo São Carlos?', a: SANKA_BRAND.styleFaqAnswer },
  { q: 'A Sanka Burgers fica em Rio Claro?', a: 'Sim. A Sanka Burgers está em fase de pré-inauguração em Rio Claro/SP.' },
  { q: 'Quais lanches estarão no lançamento?', a: 'O cardápio de lançamento tem 14 lanches, quatro porções e refrigerantes. Todos estão listados na página de cardápio.' },
  { q: 'Qual é o tamanho dos hambúrgueres?', a: 'Os lanches de carne, frango, lombo e panceta levam 250 g do respectivo recheio principal.' },
  { q: 'Posso pedir pelo WhatsApp?', a: 'Sim. Monte o pedido no site e finalize pelo WhatsApp. A Sanka confirma disponibilidade, entrega e demais detalhes diretamente com você.' },
  { q: 'A Sanka tem iFood?', a: SANKA_BRAND.isIfoodActive && SANKA_BRAND.ifoodUrl ? 'Sim. Use o link oficial disponível no site.' : 'Sim, a Sanka também atenderá pelo iFood. Enquanto o link oficial não é publicado, você já pode montar o pedido no site e confirmar pelo WhatsApp.' },
  { q: 'Por que pedir pelo site e WhatsApp?', a: 'É o canal direto da Sanka. Os valores exibidos no site não incorporam a taxa do marketplace e podem ser menores que os preços do iFood.' },
  ...(SANKA_BRAND.isClubActive ? [{ q: 'Como funciona o Clube Sanka?', a: 'As regras e os prêmios vigentes ficam disponíveis dentro da área do Clube Sanka.' }] : []),
  ...(SANKA_BRAND.isLaunchCouponActive ? [{ q: 'Tem cupom para a primeira compra?', a: `Use o cupom ${SANKA_BRAND.launchCoupon}: ${SANKA_BRAND.launchCouponLabel}.` }] : []),
  { q: 'Qual o horário de funcionamento?', a: SANKA_BRAND.openingHours },
];

function FAQ() {
  const [open, setOpen] = useState(null);

  return (
    <section className="section" aria-labelledby="faq-title" id="faq">
      <div className="wrap">
        <div data-reveal style={{ marginBottom: 48 }}>
          <div className="eyebrow">Dúvidas frequentes</div>
          <h2 id="faq-title" className="section-title">
            Perguntas<br /><em>respondidas.</em>
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 720 }}>
          {FAQ_ITEMS.map((item, i) => (
            <div
              key={i}
              style={{
                background: open === i ? 'rgba(234,88,12,0.06)' : 'var(--surface-1,#141210)',
                border: `1px solid ${open === i ? 'rgba(234,88,12,0.3)' : 'rgba(245,239,230,0.07)'}`,
                borderRadius: 12, overflow: 'hidden',
                transition: 'border-color 0.2s, background 0.2s',
              }}
              data-reveal data-delay={String(i % 4 + 1)}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                style={{
                  width: '100%', background: 'none', border: 'none',
                  padding: '18px 20px', cursor: 'pointer',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16,
                  textAlign: 'left',
                }}
                aria-expanded={open === i}
              >
                <span style={{ fontFamily: 'var(--f-h)', fontSize: 15, fontWeight: 700, color: 'var(--ink)', lineHeight: 1.35 }}>
                  {item.q}
                </span>
                <span style={{
                  flexShrink: 0, width: 24, height: 24,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  borderRadius: '50%', background: open === i ? '#EA580C' : 'rgba(245,239,230,0.08)',
                  color: open === i ? '#fff' : 'var(--ink-mute)',
                  fontSize: 16, fontWeight: 700, transition: 'all 0.2s',
                  transform: open === i ? 'rotate(45deg)' : 'none',
                }}>+</span>
              </button>
              {open === i && (
                <div style={{ padding: '0 20px 18px', color: 'var(--ink-mute)', fontSize: 14, lineHeight: 1.75 }}>
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 40 }} data-reveal>
          <p style={{ color: 'var(--ink-mute)', fontSize: 14, marginBottom: 16 }}>
            Ainda com dúvidas? Fala com a gente diretamente.
          </p>
          <a
            href={waLink('Olá! Tenho uma dúvida sobre a Sanka Burgers.')}
            className="btn btn-outline btn-sm"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => window.SankaAnalytics?.waClick('faq')}
          >
            <IcoWA /> Perguntar no WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   15. FOOTER
═══════════════════════════════════════════════════════════════ */
function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#" className="nav-logo" aria-label="Sanka Burgers — topo da página">
              <div className="nav-logo-mark" aria-hidden="true">S</div>
              <div className="nav-logo-name">SANKA<b>.</b></div>
            </a>
            <p className="footer-brand-desc">
              {SANKA_BRAND.positioningLine}
            </p>
          </div>

          <div className="footer-col">
            <h5>Navegação</h5>
            <a href="cardapio.html">Cardápio</a>
            {SANKA_BRAND.isMeatStoryActive && <a href="nossa-carne.html">Nossa Carne</a>}
            <a href="#como-funciona">Como Pedir</a>
            <a href="#localizacao">Localização</a>
            {SANKA_BRAND.isClubActive && <a href="clube.html">Clube Sanka</a>}
          </div>

          {SANKA_BRAND.isLocalSeoPagesActive && (
            <div className="footer-col">
              <h5>Páginas locais</h5>
              <a href="melhor-hamburgueria-rio-claro.html">Hamburgueria Rio Claro</a>
              <a href="delivery-hamburgueria-rio-claro.html">Delivery Rio Claro</a>
              <a href="lanche-prensado-rio-claro.html">Lanche Prensado</a>
              <a href="hamburguer-grande-rio-claro.html">Hambúrguer Grande</a>
              {SANKA_BRAND.isClubActive && <a href="clube-sanka.html">Clube Sanka</a>}
            </div>
          )}

          <div className="footer-col">
            <h5>Horário</h5>
            <div className="footer-hours" aria-label={`Horário de funcionamento no fuso ${SANKA_BRAND.timeZone}`}>
              {SANKA_BRAND.openingHoursSchedule.map(({ day, hours, closed }) => (
                <span key={day} className={closed ? 'hours-closed' : undefined}>
                  <strong>{day}:</strong> {hours}
                </span>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <h5>Contato</h5>
            {SANKA_BRAND.isInstagramActive && SANKA_BRAND.instagramUrl && (
              <a href={SANKA_BRAND.instagramUrl} target="_blank" rel="noopener noreferrer">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <IcoIG /> {SANKA_BRAND.instagramHandle}
                </span>
              </a>
            )}
            {!SANKA_BRAND.isInstagramActive && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--ink-mute)', fontSize: 13, opacity: 0.5 }}>
                <IcoIG /> Instagram em breve
              </span>
            )}
            <a href={waLink()} target="_blank" rel="noopener noreferrer" onClick={() => window.SankaAnalytics?.waClick('footer')}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <IcoWA /> {WA_DISPLAY}
              </span>
            </a>
            {SANKA_BRAND.isIfoodActive && SANKA_BRAND.ifoodUrl ? (
              <a href={SANKA_BRAND.ifoodUrl} target="_blank" rel="noopener noreferrer">iFood</a>
            ) : (
              <span style={{ color: 'var(--ink-mute)', fontSize: 13 }}>iFood confirmado · link em breve</span>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Sanka Burgers · Rio Claro / SP</p>
          <p style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
            <a href="privacidade.html" style={{ color: 'var(--ink-mute)', fontSize: 12 }}>Privacidade</a>
            {SANKA_BRAND.isClubActive && <a href="termos-clube.html" style={{ color: 'var(--ink-mute)', fontSize: 12 }}>Termos do Clube</a>}
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════════════════
   16. STICKY WhatsApp — mobile CTA fixo
═══════════════════════════════════════════════════════════════ */
function StickyWA() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const h = () => setVisible(window.scrollY > 320);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  if (!visible) return null;

  return (
    <div className="sticky-wa" role="complementary" aria-label="Acesso rápido">
      <a
        href="cardapio.html"
        className="sticky-wa-btn"
        aria-label="Montar pedido no site"
        onClick={() => window.SankaAnalytics?.viewCardapio('sticky')}
      >
        PEDIR AGORA
      </a>
      <a
        href={waLink('Olá! Preciso de ajuda com um pedido. 🍔')}
        className="sticky-wa-clube"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar com a Sanka no WhatsApp"
        onClick={() => window.SankaAnalytics?.waClick('sticky_help')}
      >
        <IcoWA /> WhatsApp
      </a>
    </div>
  );
}

/* ── Aliases para compatibilidade com imports antigos ──────── */
const Proof       = ProvaArtesanal;
const FeaturedMenu = Destaques;

export {
  MaioneseCaseira,
  Nav, Hero, Destaques, ProvaArtesanal, MonteBanner, OfertaDia,
  NossaCarneTeaser, HowItWorks, Reviews, Location, ClubeCTA, LaunchCoupon,
  FAQ, Footer, LocalBrand, StickyWA,
  Proof, FeaturedMenu,
};
export { IcoWA, IcoPin, IcoClock, IcoPhone, IcoIG, IcoArrow };
