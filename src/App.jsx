import { useState, useEffect } from 'react';
import styles from './App.module.css';
import PadelDemo from './PadelDemo.jsx';
import PedidosDemo from './PedidosDemo.jsx';
import VitrinaDemo from './VitrinaDemo.jsx';
import CloserDemo from './CloserDemo.jsx';
import { supabase } from './supabase.js';

const WHATSAPP_NUMBER = '5491166508379';
const DEMO_CONFIG = {
  padel: {
    title: 'KSM Padel Club',
    masterKey: 'KSM-PADEL-2026',
    appCode: 'KSMPADELCL',
  },
  pedidos: {
    title: 'KSM Pedidos',
    masterKey: 'KSM-PEDIDOS-2026',
    appCode: 'KSMPEDIDOS',
  },
  vitrina: {
    title: 'KSM Vitrina',
    masterKey: 'KSM-VITRINA-2026',
    appCode: 'KSMVITRINA',
  },
  closer: {
    title: 'KSM Closer Client',
    masterKey: 'KSM-CLOSER-2026',
    appCode: 'KSMCLOSER',
  },
  soberana: {
    title: 'KSM Soberana',
    masterKey: 'KSM-SOBERANA-2026',
    appCode: 'KSMSOBERAN',
    iframeUrl: 'https://store.ksmservicios.com.ar/ksm-soberana/',
  },
  presupuestos: {
    title: 'KSM Presupuestos',
    masterKey: 'KSM-PRESUPUESTOS-2026',
    appCode: 'KSMPRESUPU',
    iframeUrl: 'https://store.ksmservicios.com.ar/ksm-presupuestos/',
  },
  focus: {
    title: 'KSM Focus',
    masterKey: 'KSM-FOCUS-2026',
    appCode: 'KSMFOCUS',
    iframeUrl: 'https://store.ksmservicios.com.ar/ksm-focus/',
  },
};

const APP_SCREENSHOTS = {};

const APP_IMAGES = {
  'ksm-padel': '/celularpadel.png',
  'ksm-pedidos': '/cliente.png',
  'ksm-vitrina': '/vitrina.png',
  'ksm-closer': '/closer.png',
  'ksm-soberana': '/soberana.png',
  'ksm-presupuestos': '/presup.png',
  'ksm-focus': '/focus.png',
};

const APP_PREVIEWS = {
  'ksm-padel': {
    title: 'Turnero',
    tag: 'En vivo',
    line1: 'C1 · 18:30  ✓ Libre',
    line2: 'C2 · 20:00  ✓ Libre',
  },
  'ksm-pedidos': {
    title: 'Menú',
    tag: 'Abierto',
    line1: '🍔 Doble Cheese  $9.500',
    line2: '🚚 Enviar por WhatsApp',
  },
  'ksm-soberana': {
    title: 'Caja POS',
    tag: 'Offline',
    line1: 'Ventas hoy: $148.500',
    line2: 'Stock: 124 productos',
  },
  'ksm-presupuestos': {
    title: 'Cotizador',
    tag: 'PNG',
    line1: 'Presupuesto #108',
    line2: 'Total: $45.000 · Enviar',
  },
  'ksm-focus': {
    title: 'Pomodoro',
    tag: 'Activo',
    line1: '⏱️ 25:00 Enfoque',
    line2: '✓ 4 sesiones hoy',
  },
};

const MICROAPPS = [
  {
    id: 'ksm-padel',
    name: 'KSM Padel Club',
    category: 'Web / Android',
    license: 'Mensual: USD 6 / $8.500 ARS · Pago Único: USD 12 / $15.000 ARS',
    version: 'v1.0.0',
    problem:
      'Gestión integral para clubes de pádel: turnero rápido por WhatsApp, tablero "Falta 1", control de caja (turnos + bar/paletas) y torneos americanos.',
    features: [
      'Vista Jugador ultra simple + Vista Dueño con PIN',
      'Se entrega una WebApp propia para cada club',
      'Activación con Sistema de Licencias KSM',
    ],
    demoUrl: null,
    releaseUrl: null,
    highlighted: true,
  },
  {
    id: 'ksm-pedidos',
    name: 'KSM Pedidos',
    category: 'Web / Android',
    license: 'Mensual: USD 6 / $8.500 ARS · Pago Único: USD 12 / $15.000 ARS',
    version: 'v1.0.0',
    problem:
      'Menú digital y carrito rápido para rotiserías, hamburgueserías y emprendedores: el cliente arma su pedido y se procesa en vivo dentro de la app sin comisiones.',
    features: [
      'Vista Cliente con carrito + Vista Dueño con órdenes en vivo',
      'Control de stock, botón Abierto / Cerrado y chat directo',
      'Activación con Sistema de Licencias KSM',
    ],
    demoUrl: null,
    releaseUrl: null,
    highlighted: false,
  },
  {
    id: 'ksm-vitrina',
    name: 'KSM Vitrina',
    category: 'Web / Android',
    license: 'Mensual: USD 6 / $8.500 ARS · Pago Único: USD 12 / $15.000 ARS',
    version: 'v1.0.0',
    problem:
      'Vidriera digital para mostrar tus productos, fotos, categorías y precios en un link propio, con panel para cargar o pausar stock en vivo.',
    features: [
      'Vista Cliente pública + Vista Dueño con clave KSM',
      'Carga de productos, fotos y categorías al instante',
      'Sincronizado en la nube con Supabase',
    ],
    demoUrl: null,
    releaseUrl: null,
    highlighted: false,
  },
  {
    id: 'ksm-closer',
    name: 'KSM Closer Client',
    category: 'Web / Android',
    license: 'Mensual: USD 6 / $8.500 ARS · Pago Único: USD 12 / $15.000 ARS',
    version: 'v1.0.0',
    problem:
      'Asistente cerrador de clientes con voz y texto para tu web: presenta tu oferta, responde preguntas sobre precios o pagos y lleva al prospecto al cierre.',
    features: [
      'Habla y escucha con voz en español (100% gratis)',
      'Configura tu oferta, negocio y precio en segundos',
      'Botón directo de cierre al WhatsApp del dueño',
    ],
    demoUrl: null,
    releaseUrl: null,
    highlighted: false,
  },
  {
    id: 'ksm-soberana',
    name: 'KSM Soberana',
    category: 'Web / Android',
    license: 'Mensual: USD 6 / $8.500 ARS · Pago Único: USD 12 / $15.000 ARS',
    version: 'v1.1.0',
    problem:
      'Sistema integral de administración para negocios y comercios: punto de venta, registro de ventas, inventario y precios, libro diario, clientes, tickets e historial con soporte offline.',
    features: [
      'Funciona offline con sincronización',
      'Disponible en Android (APK) y Web PWA',
      'Activación con Sistema de Licencias KSM',
    ],
    demoUrl: 'https://store.ksmservicios.com.ar/ksm-soberana/',
    releaseUrl:
      'https://github.com/SAULTULA/store/releases/download/ksm-soberana-v1.1.0/KSM_Soberana_1.1.0.apk',
    highlighted: true,
  },
  {
    id: 'ksm-presupuestos',
    name: 'KSM Presupuestos',
    category: 'Web / Android',
    license: 'Pago Único: USD 12 / $15.000 ARS',
    version: 'v1.0.0',
    problem:
      'Crea presupuestos y recibos profesionales en 1 minuto con cálculo automático de totales y guárdalos como imagen PNG en tu Galería para enviar por WhatsApp.',
    features: [
      'Cálculo automático de totales',
      'Exportación directa en PNG para WhatsApp',
      'Activación con Sistema de Licencias KSM',
    ],
    demoUrl: 'https://store.ksmservicios.com.ar/ksm-presupuestos/',
    releaseUrl:
      'https://github.com/SAULTULA/store/releases/download/ksm-presupuestos-v1.0.0/KSM_Presupuestos_1.0.0.apk',
    highlighted: false,
  },
  {
    id: 'ksm-focus',
    name: 'KSM Focus',
    category: 'Web / Android',
    license: 'Gratis · Acceso libre',
    version: 'v1.0.0',
    problem:
      'Domina tu tiempo sin distracciones. Temporizador Pomodoro (Enfoque, Pausa y Descanso) con anillo de progreso, alertas sonoras, contador de sesiones y gestor de tareas diario offline.',
    features: [
      'Modo oscuro nativo y alertas sonoras',
      'Gestor de tareas diario 100% offline',
      '100% Gratis en Web y Android',
    ],
    demoUrl: 'https://store.ksmservicios.com.ar/ksm-focus/',
    releaseUrl:
      'https://github.com/SAULTULA/store/releases/download/ksm_focus_1.0.0-release/KSM_Focus_1.0.0.apk',
    highlighted: false,
  },
];

const DESKTOP_APPS = [
  {
    id: 'ksm-downloader',
    name: 'KSMDownloader',
    category: 'Windows (.EXE)',
    license: 'Plan Especial Desktop · Entrega tras el pago',
    version: 'v1.0.6',
    problem:
      'Descarga videos y audio de cualquier fuente (YouTube, TikTok, Instagram, Facebook y más). Incluso puedes pegar la URL de un canal completo de TikTok y descargar sus videos en alta calidad.',
    features: [
      'Ejecutable .EXE portable para Windows (sin instalación)',
      'Descarga individual o por canal completo (ej. TikTok)',
      'Entrega directa del ejecutable al confirmar el pago',
    ],
  },
];

const FILTERS = ['Todas', 'Web / Android'];

function signHwid(hwid, appCode, type) {
  const raw = `${hwid.toUpperCase()}|${appCode}|${type}|KSM2026`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36).toUpperCase().padStart(5, '0').slice(0, 5);
}

function isValidDemoKey(inputKey, hwid, demoId) {
  const clean = inputKey.trim().toUpperCase();
  const cfg = DEMO_CONFIG[demoId];
  if (!clean || !cfg) return false;
  if (clean === cfg.masterKey) return true;

  return ['DEMO1H', 'MES30D', 'FULL'].some(
    (type) => clean === `KSM-${cfg.appCode}-${type}-${signHwid(hwid, cfg.appCode, type)}`
  );
}

function getOrCreateHwid() {
  try {
    const saved = localStorage.getItem('ksm_hwid_v1');
    if (saved) return saved;
    const created = 'KSM-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    localStorage.setItem('ksm_hwid_v1', created);
    return created;
  } catch {
    return 'KSM-DEMO01';
  }
}

function buildWhatsAppLink(appName, detail) {
  const text = `Hola Saul! Me interesa adquirir la licencia KSM para "${appName}" (${detail}).`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export default function App() {
  const [activeFilter, setActiveFilter] = useState('Todas');
  const [activeDemo, setActiveDemo] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const d = params.get('demo') || params.get('app');
    return DEMO_CONFIG[d] ? d : null;
  });
  const [licensedClient, setLicensedClient] = useState(() => {
    return new URLSearchParams(window.location.search).get('cliente') || null;
  });
  const [clientStatus, setClientStatus] = useState('checking'); // 'checking' | 'active' | 'blocked'
  const [hwid] = useState(() => getOrCreateHwid());
  const [clientName, setClientName] = useState('');
  const [demoKeyInput, setDemoKeyInput] = useState('');
  const [demoUnlocked, setDemoUnlocked] = useState(false);
  const [demoError, setDemoError] = useState('');
  const [demoMinutesLeft, setDemoMinutesLeft] = useState(60);

  useEffect(() => {
    if (!licensedClient) {
      setClientStatus('active');
      return;
    }
    supabase
      .from('ksm_owners')
      .select('active')
      .eq('username', licensedClient)
      .maybeSingle()
      .then(({ data }) => {
        if (data && data.active === false) {
          setClientStatus('blocked');
        } else {
          setClientStatus('active');
        }
      })
      .catch(() => setClientStatus('active'));
  }, [licensedClient]);

  useEffect(() => {
    if (!activeDemo || licensedClient) return;
    const key = 'ksm_demo_started_at';
    let startedAt = Number(localStorage.getItem(key));
    if (!startedAt) {
      startedAt = Date.now();
      localStorage.setItem(key, String(startedAt));
    }
    const updateTimer = () => {
      const elapsed = Date.now() - startedAt;
      const left = Math.max(0, Math.ceil((60 * 60 * 1000 - elapsed) / 60000));
      setDemoMinutesLeft(left);
    };
    updateTimer();
    const id = setInterval(updateTimer, 15000);
    return () => clearInterval(id);
  }, [activeDemo]);

  const openDemo = (demoId) => {
    window.history.pushState({}, '', `?demo=${demoId}`);
    setActiveDemo(demoId);
    setDemoUnlocked(false);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const onPopState = () => {
      const d = new URLSearchParams(window.location.search).get('demo');
      setActiveDemo(DEMO_CONFIG[d] ? d : null);
      setDemoUnlocked(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const closeDemo = () => {
    window.history.pushState({}, '', window.location.pathname);
    setActiveDemo(null);
    setDemoUnlocked(false);
    window.scrollTo(0, 0);
  };

  const unlockDemo = (e) => {
    e.preventDefault();
    if (activeDemo && isValidDemoKey(demoKeyInput, hwid, activeDemo)) {
      setDemoUnlocked(true);
      setDemoKeyInput('');
      setDemoError('');
    } else {
      setDemoError('Código inválido para este HWID. Verifica o solicita uno nuevo.');
    }
  };

  if (activeDemo && DEMO_CONFIG[activeDemo]) {
    const cfg = DEMO_CONFIG[activeDemo];
    const demoTitle = cfg.title;
    const isPublicClientApp =
      activeDemo === 'padel' ||
      activeDemo === 'pedidos' ||
      activeDemo === 'vitrina' ||
      activeDemo === 'closer';
    const isDemoExpired = !licensedClient && isPublicClientApp && demoMinutesLeft === 0;
    const requestText = `Hola Saul! Solicito clave de demo para *${demoTitle}*.\nNombre: ${clientName.trim() || 'Sin nombre'}\nHWID: ${hwid}`;
    const requestWaUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(requestText)}`;

    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={`${styles.container} ${styles.header__inner}`}>
            <button
              type="button"
              onClick={closeDemo}
              className={`${styles.button} ${styles['button--secondary']}`}
            >
              ← Volver al Catálogo
            </button>
            <span className={styles.header__badge}>
              {licensedClient
                ? clientStatus === 'blocked'
                  ? 'Servicio Suspendido'
                  : `Cliente: ${licensedClient}`
                : isPublicClientApp
                  ? demoMinutesLeft > 0
                    ? `Demo libre · ${demoMinutesLeft} min restantes`
                    : 'Demo finalizada (1 hora)'
                  : demoUnlocked
                    ? 'Demo Desbloqueada'
                    : 'Acceso con Clave KSM'}
            </span>
          </div>
        </header>

        <main className={styles.section}>
          <div className={styles.container}>
            {licensedClient && clientStatus === 'blocked' ? (
              <div className={styles.card}>
                <h2 className={styles.card__title}>Servicio Suspendido</h2>
                <p className={styles.card__text}>
                  La suscripción de este negocio se encuentra pausada temporalmente.
                </p>
              </div>
            ) : isDemoExpired ? (
              <div className={styles.card}>
                <h2 className={styles.card__title}>Tiempo de prueba finalizado (1 hora)</h2>
                <p className={styles.card__text}>
                  Tu hora de prueba gratuita terminó. Adquiere tu licencia mensual ($8.500 ARS) o
                  pago único ($15.000 ARS) para tener tu propia app sin límites.
                </p>
                <div className={styles.hero__actions}>
                  <a
                    href={buildWhatsAppLink(demoTitle, 'Adquirir Licencia tras Demo')}
                    target="_blank"
                    rel="noreferrer"
                    className={`${styles.button} ${styles['button--primary']}`}
                  >
                    Adquirir Licencia por WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={closeDemo}
                    className={`${styles.button} ${styles['button--secondary']}`}
                  >
                    ← Volver al Inicio
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`${styles['demo-shell']} ${
                  !isPublicClientApp && !demoUnlocked ? styles['demo-shell--locked'] : ''
                }`}
              >
                {activeDemo === 'padel' ? (
                  <PadelDemo hwid={hwid} />
                ) : activeDemo === 'pedidos' ? (
                  <PedidosDemo hwid={hwid} />
                ) : activeDemo === 'vitrina' ? (
                  <VitrinaDemo hwid={hwid} />
                ) : activeDemo === 'closer' ? (
                  <CloserDemo />
                ) : (
                  <iframe
                    src={cfg.iframeUrl}
                    title={demoTitle}
                    style={{ width: '100%', height: '78vh', border: 'none', borderRadius: '14px' }}
                  />
                )}
              </div>
            )}
          </div>
        </main>

        {!isPublicClientApp && !demoUnlocked && (
          <div className={styles['modal-overlay']}>
            <div className={styles.modal}>
              <h2 className={styles.card__title}>Activar Prueba — {demoTitle}</h2>
              <p className={styles.card__text}>
                La app está lista detrás de esta ventana. Solicita tu clave enviando tu nombre y
                HWID por WhatsApp.
              </p>
              <div className={styles.modal__hwid}>HWID: {hwid}</div>

              <input
                type="text"
                placeholder="Tu nombre"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className={styles.modal__input}
              />

              <a
                href={requestWaUrl}
                target="_blank"
                rel="noreferrer"
                className={`${styles.button} ${styles['button--secondary']}`}
              >
                Solicitar Demo por WhatsApp
              </a>

              <form onSubmit={unlockDemo} className={styles.hero__actions}>
                <input
                  type="password"
                  placeholder="Ingresa el código recibido"
                  value={demoKeyInput}
                  onChange={(e) => setDemoKeyInput(e.target.value)}
                  className={styles.modal__input}
                />
                <button type="submit" className={`${styles.button} ${styles['button--primary']}`}>
                  Desbloquear App
                </button>
              </form>
              {demoError && <p className={styles.card__text}>{demoError}</p>}
              <button
                type="button"
                onClick={closeDemo}
                className={`${styles.button} ${styles['button--secondary']}`}
              >
                ← Volver al Inicio
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const filteredApps =
    activeFilter === 'Todas'
      ? MICROAPPS
      : MICROAPPS.filter((app) => app.category === activeFilter);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={`${styles.container} ${styles.header__inner}`}>
          <a href="#inicio" className={styles.header__brand}>
            <img src="/ksm.png" alt="KSM MicroApps" className={styles.header__logo} />
            <span>KSM</span>
            <span className={styles.header__badge}>MicroApps</span>
          </a>

          <nav className={styles.header__nav}>
            <a href="#catalogo" className={styles.header__link}>
              Catálogo
            </a>
            <a href="#a-medida" className={styles.header__link}>
              A Medida
            </a>
            <a href="#faq" className={styles.header__link}>
              Licencias
            </a>
            <a
              href={buildWhatsAppLink('Consulta general', 'Catálogo KSM')}
              target="_blank"
              rel="noreferrer"
              className={`${styles.button} ${styles['button--primary']}`}
            >
              Consultar por WhatsApp
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section id="inicio" className={styles.hero}>
          <div className={`${styles.container} ${styles.hero__grid}`}>
            <div className={styles.hero__content}>
              <span className={styles.hero__eyebrow}>Web · Android · Windows</span>
              <h1 className={styles.hero__title}>
                MicroApps <span className={styles.hero__highlight}>listas para usar</span>
              </h1>
              <p className={styles.hero__subtitle}>
                Herramientas concretas para comercios, clubes y profesionales. Elige la que
                necesitas y actívala hoy mismo.
              </p>
              <div className={styles.hero__actions}>
                <a href="#catalogo" className={`${styles.button} ${styles['button--primary']}`}>
                  Ver Apps Disponibles
                </a>
                <a href="#a-medida" className={`${styles.button} ${styles['button--secondary']}`}>
                  Quiero una a medida
                </a>
              </div>
            </div>

            <div className={styles['phone-wrap']}>
              <img
                src="/celularpadel.png"
                alt="KSM MicroApps en tu celular"
                className={styles['hero-phone-img']}
              />
            </div>
          </div>
        </section>

        <section id="catalogo" className={`${styles.section} ${styles['section--alt']}`}>
          <div className={styles.container}>
            <header className={styles.section__header}>
              <h2 className={styles.section__title}>Catálogo KSM</h2>
              <p className={styles.section__description}>
                Cada app incluye acceso de prueba y activación con clave KSM.
              </p>

              <div className={styles.hero__actions}>
                {FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`${styles.button} ${
                      activeFilter === filter ? styles['button--primary'] : styles['button--secondary']
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </header>

            <div className={styles.list}>
              {filteredApps.map((app) => {
                const shots = APP_SCREENSHOTS[app.id];
                const singleImg = APP_IMAGES[app.id];
                const cardEl = (
                  <article
                    key={app.id}
                    className={`${styles.card} ${app.highlighted ? styles['card--highlighted'] : ''}`}
                  >
                    {!shots && !singleImg && APP_PREVIEWS[app.id] && (
                      <div className={styles['mini-phone']} aria-hidden="true">
                        <div className={styles['mini-phone__bar']} />
                        <div className={styles['mini-phone__screen']}>
                          <div className={styles['mini-phone__top']}>
                            <span>{APP_PREVIEWS[app.id].title}</span>
                            <span className={styles['mini-phone__tag']}>
                              {APP_PREVIEWS[app.id].tag}
                            </span>
                          </div>
                          <div className={styles['mini-phone__row']}>
                            {APP_PREVIEWS[app.id].line1}
                          </div>
                          <div className={styles['mini-phone__row']}>
                            {APP_PREVIEWS[app.id].line2}
                          </div>
                        </div>
                      </div>
                    )}
                    <span className={styles.hero__eyebrow}>
                      {app.category} · {app.version}
                    </span>
                    <h3 className={styles.card__title}>{app.name}</h3>
                    <p className={styles.card__license}>{app.license}</p>
                    <p className={styles.card__text}>{app.problem}</p>

                    <ul className={styles.card__list}>
                      {app.features.map((feat) => (
                        <li key={feat} className={styles['card__list-item']}>
                          ✓ {feat}
                        </li>
                      ))}
                    </ul>

                    <div className={styles.hero__actions}>
                      {app.id === 'ksm-focus' ? (
                        <a
                          href={app.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className={`${styles.button} ${styles['button--primary']}`}
                        >
                          Usar Gratis
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openDemo(app.id.replace('ksm-', ''))}
                          className={`${styles.button} ${
                            app.highlighted ? styles['button--primary'] : styles['button--secondary']
                          }`}
                        >
                          Prueba
                        </button>
                      )}
                    </div>
                  </article>
                );

                if (shots) {
                  return (
                    <div key={app.id} className={styles.showcase}>
                      <div className={styles.showcase__side}>
                        <span className={styles.showcase__label}>Vista Cliente</span>
                        <img
                          src={shots.client}
                          alt={`Vista Cliente — ${app.name}`}
                          className={styles.showcase__img}
                        />
                      </div>
                      {cardEl}
                      <div className={styles.showcase__side}>
                        <span className={styles.showcase__label}>Vista Admin</span>
                        <img
                          src={shots.admin}
                          alt={`Vista Admin — ${app.name}`}
                          className={styles.showcase__img}
                        />
                      </div>
                    </div>
                  );
                }

                if (singleImg) {
                  return (
                    <div key={app.id} className={`${styles.showcase} ${styles['showcase--two']}`}>
                      <div className={styles.showcase__side}>
                        <img
                          src={singleImg}
                          alt={app.name}
                          className={styles.showcase__img}
                        />
                      </div>
                      {cardEl}
                    </div>
                  );
                }

                return cardEl;
              })}
            </div>
          </div>
        </section>

        <section id="desktop-exe" className={styles.section}>
          <div className={styles.container}>
            <header className={styles.section__header}>
              <span className={styles.hero__eyebrow}>Plan Especial Desktop (.EXE)</span>
              <h2 className={styles.section__title}>Apps Nativas para Windows</h2>
              <p className={styles.section__description}>
                Herramientas ejecutables (.exe) que corren directo en tu PC con máxima potencia, no
                usables desde navegador web.
              </p>
            </header>

            <div className={`${styles.grid} ${styles['grid--2']}`}>
              {DESKTOP_APPS.map((app) => (
                <article key={app.id} className={`${styles.card} ${styles['card--highlighted']}`}>
                  <span className={styles.hero__eyebrow}>
                    {app.category} · {app.version}
                  </span>
                  <h3 className={styles.card__title}>{app.name}</h3>
                  <p className={styles.card__license}>{app.license}</p>
                  <p className={styles.card__text}>{app.problem}</p>

                  <ul className={styles.card__list}>
                    {app.features.map((feat) => (
                      <li key={feat} className={styles['card__list-item']}>
                        ✓ {feat}
                      </li>
                    ))}
                  </ul>

                  <div className={styles.hero__actions}>
                    <a
                      href={buildWhatsAppLink(app.name, `Plan Especial Desktop ${app.version}`)}
                      target="_blank"
                      rel="noreferrer"
                      className={`${styles.button} ${styles['button--primary']}`}
                    >
                      Solicitar por WhatsApp
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="a-medida" className={`${styles.section} ${styles['section--alt']}`}>
          <div className={styles.container}>
            <header className={styles.section__header}>
              <h2 className={styles.section__title}>¿Necesitas una app a medida?</h2>
              <p className={styles.section__description}>
                Si tienes un problema puntual en tu oficio o local, armamos la herramienta y te la
                entregamos lista para usar.
              </p>
              <div className={styles.hero__actions}>
                <a
                  href={buildWhatsAppLink('MicroApp a Medida', 'Cotización')}
                  target="_blank"
                  rel="noreferrer"
                  className={`${styles.button} ${styles['button--primary']}`}
                >
                  Cotizar mi MicroApp por WhatsApp
                </a>
              </div>
            </header>
          </div>
        </section>

        <section id="faq" className={`${styles.section} ${styles['section--alt']}`}>
          <div className={styles.container}>
            <header className={styles.section__header}>
              <h2 className={styles.section__title}>Planes y Licencias KSM</h2>
              <p className={styles.section__description}>
                Elige licencia mensual o pago único definitivo. Activación inmediata por WhatsApp.
              </p>
            </header>

            <div className={`${styles.grid} ${styles['grid--2']}`}>
              <article className={styles.card}>
                <h3 className={styles.card__title}>Licencia Mensual</h3>
                <p className={styles.card__price}>
                  USD 6 <span className={styles['card__price-note']}>/ $8.500 ARS por mes</span>
                </p>
                <p className={styles.card__text}>
                  Ideal para probar en tu negocio sin compromiso largo. Incluye soporte y
                  actualizaciones mientras esté activa.
                </p>
              </article>

              <article className={`${styles.card} ${styles['card--highlighted']}`}>
                <h3 className={styles.card__title}>Licencia Pago Único (Vitalicia)</h3>
                <p className={styles.card__price}>
                  USD 12 <span className={styles['card__price-note']}>/ $15.000 ARS única vez</span>
                </p>
                <p className={styles.card__text}>
                  Pagas una sola vez y la licencia queda activa para siempre en tu dispositivo o
                  negocio.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footer__inner}`}>
          <a
            href="https://ksmservicios.com.ar"
            target="_blank"
            rel="noreferrer"
            className={styles.footer__link}
          >
            <img src="/ksm.png" alt="KSM Servicios" className={styles.footer__logo} />
            <span>ksmservicios.com.ar</span>
          </a>
          <span>·</span>
          <span>© {new Date().getFullYear()} KSM MicroApps</span>
        </div>
      </footer>
    </div>
  );
}
