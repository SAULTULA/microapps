import { useState, useEffect } from 'react';
import styles from './RhythmPanel.module.css';

const SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1IQh5vXRwQOBSN0RXwIv-wtzSIbZgD-lOcbEghfGXFZI/edit?gid=0#gid=0';

const WEEKLY_TASKS = [
  {
    id: 'lunes',
    day: 'Lunes — Compromiso',
    goal: 'Activar a la comunidad preguntando qué microapp o mejora sacan esta semana.',
    message:
      '🚀 *¡Arrancamos la semana en KSM MicroApps!*\n\n¿Qué microapp, automatización o mejora vas a construir esta semana? Escríbelo aquí abajo en 1 línea para comprometerte con el grupo. 👇',
  },
  {
    id: 'miercoles',
    day: 'Miércoles — Mentoría / Tip',
    goal: 'Compartir un tip técnico en el grupo gratis y dar la llamada en vivo en el Grupo VIP.',
    message:
      '🛠️ *Miércoles de Builders*\n\nHoy tenemos sesión en vivo en el *Grupo VIP* para destrabar proyectos y revisar código. Si todavía estás en el grupo gratis y quieres sumarte, escríbeme por privado. 💬',
  },
  {
    id: 'viernes',
    day: 'Viernes — Demo Day',
    goal: 'Pedir capturas o links de avances para celebrar logros y generar prueba social.',
    message:
      '🎉 *¡Viernes de Demos!*\n\nSube una captura, video corto o link de lo que lograste avanzar esta semana en *🚀 Muestra tu Avance*. No importa si es chico, ¡lo importante es lanzar!',
  },
];

const STORAGE_KEY = 'ksm_rhythm_done_v1';

export default function RhythmPanel() {
  const [doneMap, setDoneMap] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doneMap));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, [doneMap]);

  const toggleDay = (id) => {
    setDoneMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetWeek = () => {
    setDoneMap({});
  };

  const copyMessage = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback silencioso
    }
  };

  return (
    <div className={styles.panel}>
      <div className={styles.panel__top}>
        <div className={styles.panel__heading}>
          <span className={styles.panel__tag}>MicroApp de Muestra en Vivo</span>
          <h3 className={styles.panel__title}>Organizador de Ritmo Semanal</h3>
        </div>

        <div className={styles.panel__actions}>
          <a
            href={SHEET_URL}
            target="_blank"
            rel="noreferrer"
            className={`${styles.panel__btn} ${styles['panel__btn--sheet']}`}
          >
            Abrir Google Sheet VIP
          </a>
          <button type="button" onClick={resetWeek} className={styles.panel__btn}>
            Reiniciar semana
          </button>
        </div>
      </div>

      <div className={styles.panel__grid}>
        {WEEKLY_TASKS.map((item) => {
          const isDone = Boolean(doneMap[item.id]);
          return (
            <article
              key={item.id}
              className={`${styles.day} ${isDone ? styles['day--done'] : ''}`}
            >
              <div className={styles.day__header}>
                <h4 className={styles.day__name}>{item.day}</h4>
                <label className={styles.day__check}>
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => toggleDay(item.id)}
                    className={styles.day__checkbox}
                  />
                  Hecho
                </label>
              </div>

              <p className={styles.day__goal}>{item.goal}</p>

              <button
                type="button"
                onClick={() => copyMessage(item.id, item.message)}
                className={styles.day__copy}
              >
                {copiedId === item.id ? '✓ Mensaje copiado' : 'Copiar mensaje para WhatsApp'}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
