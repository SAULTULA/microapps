import styles from './App.module.css';

// Reemplaza estos enlaces con tu link de Comunidad de WhatsApp y tu número de WhatsApp Business
const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/TU_LINK_DE_COMUNIDAD';
const WHATSAPP_VIP_URL =
  'https://wa.me/5490000000000?text=Hola!%20Quiero%20sumarme%20a%20KSM%20Builders%20VIP';

export default function App() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={`${styles.container} ${styles.header__inner}`}>
          <a href="#inicio" className={styles.header__brand}>
            <span>KSM MicroApps</span>
            <span className={styles.header__badge}>Lab</span>
          </a>

          <nav className={styles.header__nav}>
            <a href="#como-funciona" className={styles.header__link}>
              Cómo funciona
            </a>
            <a href="#planes" className={styles.header__link}>
              Membresía
            </a>
            <a href="#reglas" className={styles.header__link}>
              Reglas
            </a>
            <a
              href={WHATSAPP_COMMUNITY_URL}
              target="_blank"
              rel="noreferrer"
              className={`${styles.button} ${styles['button--primary']}`}
            >
              Unirme Gratis
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section id="inicio" className={styles.hero}>
          <div className={`${styles.container} ${styles.hero__content}`}>
            <span className={styles.hero__eyebrow}>Comunidad de Aprendizaje en WhatsApp</span>
            <h1 className={styles.hero__title}>
              De la idea a tu primera <span className={styles.hero__highlight}>MicroApp real</span>
            </h1>
            <p className={styles.hero__subtitle}>
              Conecta con otros creadores, resuelve bloqueos técnicos y construye herramientas útiles,
              automatizaciones y proyectos con IA paso a paso.
            </p>
            <div className={styles.hero__actions}>
              <a
                href={WHATSAPP_COMMUNITY_URL}
                target="_blank"
                rel="noreferrer"
                className={`${styles.button} ${styles['button--primary']}`}
              >
                Entrar a la Comunidad Gratis
              </a>
              <a href="#planes" className={`${styles.button} ${styles['button--secondary']}`}>
                Ver Mentoría VIP
              </a>
            </div>
          </div>
        </section>

        <section id="como-funciona" className={`${styles.section} ${styles['section--alt']}`}>
          <div className={styles.container}>
            <header className={styles.section__header}>
              <h2 className={styles.section__title}>¿Cómo funciona por dentro?</h2>
              <p className={styles.section__description}>
                Sin plataformas complicadas. Todo ocurre directo en nuestra Comunidad de WhatsApp.
              </p>
            </header>

            <div className={`${styles.grid} ${styles['grid--3']}`}>
              <article className={styles.card}>
                <span className={styles.card__icon}>👋</span>
                <h3 className={styles.card__title}>1. Preséntate y Conecta</h3>
                <p className={styles.card__text}>
                  Cuéntanos qué sabes hacer y qué problema quieres resolver. Encuentra socios o
                  colaboradores para tu idea.
                </p>
              </article>

              <article className={styles.card}>
                <span className={styles.card__icon}>🛠️</span>
                <h3 className={styles.card__title}>2. Construye sin trabarte</h3>
                <p className={styles.card__text}>
                  Comparte tus dudas de código, prompts o APIs en el subgrupo técnico y recibe ayuda
                  práctica de la comunidad.
                </p>
              </article>

              <article className={styles.card}>
                <span className={styles.card__icon}>🚀</span>
                <h3 className={styles.card__title}>3. Lanza y Monetiza</h3>
                <p className={styles.card__text}>
                  Muestra tus avances, recibe feedback real y aprende a llevar tu microapp a
                  producción para generar ingresos.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="planes" className={styles.section}>
          <div className={styles.container}>
            <header className={styles.section__header}>
              <h2 className={styles.section__title}>Elige cómo participar</h2>
              <p className={styles.section__description}>
                Empieza gratis hoy mismo o acelera tu proyecto con acompañamiento directo.
              </p>
            </header>

            <div className={`${styles.grid} ${styles['grid--2']}`}>
              <article className={styles.card}>
                <h3 className={styles.card__title}>Comunidad Abierta</h3>
                <p className={styles.card__price}>
                  \$0 <span className={styles['card__price-note']}>/ para siempre</span>
                </p>
                <ul className={styles.card__list}>
                  <li className={styles['card__list-item']}>✓ Acceso a la Comunidad de WhatsApp</li>
                  <li className={styles['card__list-item']}>✓ Subgrupos de Ideas, Ayuda y Avances</li>
                  <li className={styles['card__list-item']}>✓ Conexión con otros creadores</li>
                </ul>
                <a
                  href={WHATSAPP_COMMUNITY_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={`${styles.button} ${styles['button--secondary']}`}
                >
                  Unirme Gratis
                </a>
              </article>

              <article className={`${styles.card} ${styles['card--highlighted']}`}>
                <h3 className={styles.card__title}>KSM Builders VIP</h3>
                <p className={styles.card__price}>
                  \$15 USD <span className={styles['card__price-note']}>/ mes</span>
                </p>
                <ul className={styles.card__list}>
                  <li className={styles['card__list-item']}>✓ Todo lo de la Comunidad Abierta</li>
                  <li className={styles['card__list-item']}>✓ 1 Mentoría grupal en vivo por semana</li>
                  <li className={styles['card__list-item']}>✓ Revisión de código y arquitectura</li>
                  <li className={styles['card__list-item']}>✓ Plantillas base y prioridad en dudas</li>
                </ul>
                <a
                  href={WHATSAPP_VIP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={`${styles.button} ${styles['button--primary']}`}
                >
                  Quiero acceso VIP
                </a>
              </article>
            </div>
          </div>
        </section>

        <section id="reglas" className={`${styles.section} ${styles['section--alt']}`}>
          <div className={styles.container}>
            <header className={styles.section__header}>
              <h2 className={styles.section__title}>Reglas de Oro</h2>
              <p className={styles.section__description}>
                Mantenemos un ambiente sano, seguro y enfocado en construir.
              </p>
            </header>

            <div className={`${styles.grid} ${styles['grid--3']}`}>
              <article className={styles.card}>
                <h3 className={styles.card__title}>Respeto y Cero Ego</h3>
                <p className={styles.card__text}>
                  Todos empezamos desde cero. Críticas siempre constructivas y sobre el proyecto.
                </p>
              </article>
              <article className={styles.card}>
                <h3 className={styles.card__title}>Privacidad y Cero Spam</h3>
                <p className={styles.card__text}>
                  Prohibido escribir al privado a otros miembros para vender o hacer spam sin permiso.
                </p>
              </article>
              <article className={styles.card}>
                <h3 className={styles.card__title}>Tu código es tuyo</h3>
                <p className={styles.card__text}>
                  Lo que construyas te pertenece 100%. Nunca compartas API keys ni datos sensibles.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <p>© {new Date().getFullYear()} KSM MicroApps Lab — ksmservicios.com.ar</p>
        </div>
      </footer>
    </div>
  );
}
