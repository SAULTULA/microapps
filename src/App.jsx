import { useState } from 'react';
import styles from './App.module.css';

const WHATSAPP_NUMBER = '5491166508379';

const MICROAPPS = [
  {
    id: 'presupuestos-oficios',
    name: 'Presupuestos para Oficios',
    category: 'Pago Único',
    price: 'USD 27',
    problem: 'Plomeros, electricistas y técnicos que envían cotizaciones desordenadas por WhatsApp.',
    features: [
      'Genera presupuestos profesionales en 1 minuto',
      'Listo para enviar por WhatsApp o PDF',
      'Funciona en celular sin instalar nada',
    ],
    highlighted: true,
  },
  {
    id: 'costeo-recetas',
    name: 'Costeo de Recetas (Pastelería)',
    category: 'Pago Único',
    price: 'USD 19',
    problem: 'Pasteleros y emprendedores gastronómicos que fijan precios sin calcular su costo real.',
    features: [
      'Desglose exacto por gramos e insumos',
      'Cálculo automático de margen (1.5x, 2x, 2.5x)',
      'Actualización rápida de precios',
    ],
    highlighted: false,
  },
  {
    id: 'control-gastos',
    name: 'Control de Gastos Personales',
    category: 'Pago Único',
    price: 'USD 17',
    problem: 'Personas que llegan justas a fin de mes sin claridad sobre en qué se va su dinero.',
    features: [
      'Registro diario en 10 segundos',
      'Resumen visual por categorías',
      'Privacidad total en tu navegador',
    ],
    highlighted: false,
  },
  {
    id: 'turnos-agenda',
    name: 'Agenda y Turnos Rápidos',
    category: 'Suscripción',
    price: 'USD 12 / mes',
    problem: 'Profesionales y canchas/estudios que pierden tiempo coordinando horarios por chat.',
    features: [
      'Link propio para que reserven solos',
      'Recordatorios listos para WhatsApp',
      'Panel simple desde el celular',
    ],
    highlighted: false,
  },
  {
    id: 'tarifa-hora',
    name: 'Calculadora de Tarifa por Hora',
    category: 'Pago Único',
    price: 'USD 12',
    problem: 'Freelancers e independientes sin criterio claro para cotizar su tiempo y gastos fijos.',
    features: [
      'Calcula tu valor hora mínimo rentable',
      'Incluye impuestos y días no laborables',
      'Exporta tu tarifa base al instante',
    ],
    highlighted: false,
  },
  {
    id: 'libreta-mascota',
    name: 'Libreta Digital de Mascota',
    category: 'Pago Único',
    price: 'USD 9',
    problem: 'Dueños que olvidan fechas de vacunación, desparasitación y controles veterinarios.',
    features: [
      'Historial de vacunas y peso',
      'Alertas de próximos controles',
      'Acceso rápido en cualquier emergencia',
    ],
    highlighted: false,
  },
];

const FILTERS = ['Todas', 'Pago Único', 'Suscripción'];

function buildWhatsAppLink(appName, price) {
  const text = `Hola Saul! Me interesa la MicroApp "${appName}" (${price}). ¿Me pasas el acceso o demo?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export default function App() {
  const [activeFilter, setActiveFilter] = useState('Todas');

  const filteredApps =
    activeFilter === 'Todas'
      ? MICROAPPS
      : MICROAPPS.filter((app) => app.category === activeFilter);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={`${styles.container} ${styles.header__inner}`}>
          <a href="#inicio" className={styles.header__brand}>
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
              Preguntas
            </a>
            <a
              href={buildWhatsAppLink('Consulta general', 'Catálogo')}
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
          <div className={`${styles.container} ${styles.hero__content}`}>
            <span className={styles.hero__eyebrow}>Sin descargas · Celular y PC · Entrega inmediata</span>
            <h1 className={styles.hero__title}>
              MicroApps listas para <span className={styles.hero__highlight}>resolver tu día</span>
            </h1>
            <p className={styles.hero__subtitle}>
              Herramientas web ligeras, rápidas y enfocadas en un solo problema real. Paga una vez o
              suscríbete y úsala hoy mismo desde tu navegador.
            </p>
            <div className={styles.hero__actions}>
              <a href="#catalogo" className={`${styles.button} ${styles['button--primary']}`}>
                Ver MicroApps Disponibles
              </a>
              <a href="#a-medida" className={`${styles.button} ${styles['button--secondary']}`}>
                Quiero una a medida
              </a>
            </div>
          </div>
        </section>

        <section id="catalogo" className={`${styles.section} ${styles['section--alt']}`}>
          <div className={styles.container}>
            <header className={styles.section__header}>
              <h2 className={styles.section__title}>Catálogo de MicroApps</h2>
              <p className={styles.section__description}>
                Elige la herramienta que necesitas. Acceso inmediato tras el pago por MercadoPago o
                PayPal.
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

            <div className={`${styles.grid} ${styles['grid--3']}`}>
              {filteredApps.map((app) => (
                <article
                  key={app.id}
                  className={`${styles.card} ${app.highlighted ? styles['card--highlighted'] : ''}`}
                >
                  <span className={styles.hero__eyebrow}>{app.category}</span>
                  <h3 className={styles.card__title}>{app.name}</h3>
                  <p className={styles.card__price}>{app.price}</p>
                  <p className={styles.card__text}>{app.problem}</p>

                  <ul className={styles.card__list}>
                    {app.features.map((feat) => (
                      <li key={feat} className={styles['card__list-item']}>
                        ✓ {feat}
                      </li>
                    ))}
                  </ul>

                  <a
                    href={buildWhatsAppLink(app.name, app.price)}
                    target="_blank"
                    rel="noreferrer"
                    className={`${styles.button} ${
                      app.highlighted ? styles['button--primary'] : styles['button--secondary']
                    }`}
                  >
                    Comprar / Pedir Demo
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="a-medida" className={styles.section}>
          <div className={styles.container}>
            <header className={styles.section__header}>
              <h2 className={styles.section__title}>¿Necesitas una MicroApp para tu negocio?</h2>
              <p className={styles.section__description}>
                Si tienes un problema específico en tu oficio o empresa, la diseñamos y la dejamos
                funcionando en tu propio link en días.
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
              <h2 className={styles.section__title}>Preguntas Frecuentes</h2>
            </header>

            <div className={`${styles.grid} ${styles['grid--3']}`}>
              <article className={styles.card}>
                <h3 className={styles.card__title}>¿Tengo que descargar algo?</h3>
                <p className={styles.card__text}>
                  No. Todas las MicroApps funcionan directo en el navegador de tu celular o
                  computadora.
                </p>
              </article>
              <article className={styles.card}>
                <h3 className={styles.card__title}>¿Cómo pago y recibo el acceso?</h3>
                <p className={styles.card__text}>
                  Puedes abonar por MercadoPago (alias saul.tula.mp) o PayPal. Apenas confirmas, te
                  enviamos tu link de acceso.
                </p>
              </article>
              <article className={styles.card}>
                <h3 className={styles.card__title}>¿Pago único o suscripción?</h3>
                <p className={styles.card__text}>
                  Depende de la herramienta: la mayoría son de pago único de por vida, y las que
                  requieren servidor tienen suscripción mensual.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <p>© {new Date().getFullYear()} KSM MicroApps — microapps.ksmservicios.com.ar</p>
        </div>
      </footer>
    </div>
  );
}
