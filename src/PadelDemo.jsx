import { useState, useEffect } from 'react';
import styles from './PadelDemo.module.css';
import { sbGet, sbPost, sbDelete } from './supabase.js';

const WHATSAPP_NUMBER = '5491166508379';
const DEMO_PIN = '1234';
const COURT_PRICE = 24000;

const HOURS = [
  '08:00',
  '09:30',
  '11:00',
  '12:30',
  '14:00',
  '15:30',
  '17:00',
  '18:30',
  '20:00',
  '21:30',
  '23:00',
];

const INITIAL_BOOKINGS = {
  'Cancha 1-18:30': { player: 'Lucas M.', status: 'pagado', fixed: false },
  'Cancha 1-20:00': { player: 'Grupo de Juan', status: 'fijo', fixed: true },
  'Cancha 2-18:30': { player: 'Martín R.', status: 'senado', fixed: false },
  'Cancha 2-20:00': { player: 'Sofía P.', status: 'reservado', fixed: false },
  'Cancha 3-21:30': { player: 'Fede G.', status: 'pagado', fixed: false },
  'Cancha 4-20:00': { player: 'Torneo Club', status: 'fijo', fixed: true },
};

const STATUS_LABEL = {
  reservado: 'Sin seña',
  senado: 'Señado 50%',
  pagado: 'Pagado 100%',
  fijo: 'Turno Fijo',
};

const NEXT_STATUS = {
  libre: 'reservado',
  reservado: 'senado',
  senado: 'pagado',
  pagado: 'fijo',
  fijo: 'libre',
};

const INITIAL_MATCHES = [
  { id: 1, info: 'Hoy 20:00 · Cancha 2 · 5ta · Falta 1' },
  { id: 2, info: 'Mañana 19:30 · Cancha 1 · 6ta · Faltan 2' },
];

export default function PadelDemo({ hwid = 'KSM-DEMO01' }) {
  const [view, setView] = useState('player'); // 'player' | 'admin'
  const [pinInput, setPinInput] = useState('');
  const [adminUnlocked, setAdminUnlocked] = useState(false);

  const [courtCount, setCourtCount] = useState(4);
  const [bizName, setBizName] = useState(() => localStorage.getItem('ksm_padel_biz_name') || 'Mi Club de Pádel');
  const [bizLogo, setBizLogo] = useState(() => localStorage.getItem('ksm_padel_biz_logo') || '');
  const courts = Array.from({ length: courtCount }, (_, i) => `Cancha ${i + 1}`);

  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [newPlayerName, setNewPlayerName] = useState('Carlos T.');

  const [matches, setMatches] = useState(INITIAL_MATCHES);
  const [newMatchText, setNewMatchText] = useState('');

  const syncPadel = async () => {
    try {
      const [bData, mData] = await Promise.all([
        sbGet('padel_bookings?select=*'),
        sbGet('padel_matches?select=*&order=id.desc'),
      ]);
      if (Array.isArray(bData) && bData.length > 0) {
        const map = {};
        bData.forEach((row) => {
          map[row.id] = { player: row.player, status: row.status, fixed: Boolean(row.fixed) };
        });
        setBookings(map);
      }
      if (Array.isArray(mData) && mData.length > 0) {
        setMatches(mData);
      }
    } catch {
      // Silencioso si aún no se creó la tabla
    }
  };

  useEffect(() => {
    syncPadel();
    const timer = setInterval(syncPadel, 5000);
    return () => clearInterval(timer);
  }, []);

  const [barItems, setBarItems] = useState([
    { id: 1, concept: 'Alquiler 2 Paletas + Tubo pelotas', amount: 8500, paid: true },
    { id: 2, concept: '4 Aguas + 2 Gatorade (Cancha 2)', amount: 7200, paid: false },
  ]);
  const [barConcept, setBarConcept] = useState('');
  const [barAmount, setBarAmount] = useState('');

  const [playersText, setPlayersText] = useState('Juan, Pedro, Lucas, Nico, Sofi, Agus, Leo, Dani');
  const [rounds, setRounds] = useState([]);

  const reserveSlot = async (court, hour) => {
    const key = `${court}-${hour}`;
    if (bookings[key]) return;
    const player = window.prompt(`Tu nombre para reservar ${court} a las ${hour}:`);
    if (!player || !player.trim()) return;
    const entry = { player: player.trim(), status: 'reservado', fixed: false };
    setBookings((prev) => ({ ...prev, [key]: entry }));
    try {
      await sbPost('padel_bookings', { id: key, ...entry }, true);
    } catch {
      // Ignorar
    }
  };

  const sendReminder = (court, hour, player) => {
    const msg = `Hola ${player}, te recordamos tu turno hoy a las ${hour} en ${court}.`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const cycleBooking = async (court, hour) => {
    const key = `${court}-${hour}`;
    const current = bookings[key];
    const currentStatus = current ? current.status : 'libre';
    const next = NEXT_STATUS[currentStatus];

    if (next === 'libre') {
      const copy = { ...bookings };
      delete copy[key];
      setBookings(copy);
      try {
        await sbDelete(`padel_bookings?id=eq.${encodeURIComponent(key)}`);
      } catch {
        // Ignorar
      }
      return;
    }

    const entry = {
      player: current?.player || newPlayerName.trim() || 'Cliente',
      status: next,
      fixed: next === 'fijo',
    };
    setBookings((prev) => ({ ...prev, [key]: entry }));
    try {
      await sbPost('padel_bookings', { id: key, ...entry }, true);
    } catch {
      // Ignorar
    }
  };

  const joinMatch = (info) => {
    const msg = `Hola! Me sumo al partido: *${info}*`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const addMatch = async (e) => {
    e.preventDefault();
    if (!newMatchText.trim()) return;
    const item = { id: Date.now(), info: newMatchText.trim() };
    setMatches((prev) => [item, ...prev]);
    setNewMatchText('');
    try {
      await sbPost('padel_matches', item);
    } catch {
      // Ignorar
    }
  };

  const unlockAdmin = (e) => {
    e.preventDefault();
    const clean = pinInput.trim().toUpperCase();
    if (clean === DEMO_PIN || clean === 'KSM-PADEL-2026' || clean.startsWith('KSM-KSMPADELCL-')) {
      setAdminUnlocked(true);
      setPinInput('');
    }
  };

  const addBarItem = (e) => {
    e.preventDefault();
    const num = Number(barAmount);
    if (!barConcept.trim() || !num) return;
    setBarItems((prev) => [
      { id: Date.now(), concept: barConcept.trim(), amount: num, paid: true },
      ...prev,
    ]);
    setBarConcept('');
    setBarAmount('');
  };

  const generateAmericano = () => {
    const list = playersText
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    if (list.length < 4) return;
    const shuffled = [...list].sort(() => Math.random() - 0.5);
    const pairs = [];
    for (let i = 0; i + 3 < shuffled.length; i += 4) {
      pairs.push(
        `Cancha ${pairs.length + 1}: ${shuffled[i]} / ${shuffled[i + 1]} vs ${shuffled[i + 2]} / ${shuffled[i + 3]}`
      );
    }
    setRounds(pairs);
  };

  // Cálculos reales para Resumen del Día
  const totalSlots = courts.length * HOURS.length;
  const bookingEntries = Object.entries(bookings).filter(([key]) => {
    const [court] = key.split('-');
    return courts.includes(court);
  });
  const occupancyPct = Math.round((bookingEntries.length / totalSlots) * 100);

  const courtIncome = bookingEntries.reduce((acc, [, b]) => {
    if (b.status === 'pagado' || b.status === 'fijo') return acc + COURT_PRICE;
    if (b.status === 'senado') return acc + COURT_PRICE * 0.5;
    return acc;
  }, 0);

  const courtDebt = bookingEntries.reduce((acc, [, b]) => {
    if (b.status === 'reservado') return acc + COURT_PRICE;
    if (b.status === 'senado') return acc + COURT_PRICE * 0.5;
    return acc;
  }, 0);

  const barIncome = barItems.filter((i) => i.paid).reduce((acc, i) => acc + i.amount, 0);
  const barDebt = barItems.filter((i) => !i.paid).reduce((acc, i) => acc + i.amount, 0);

  return (
    <div className={styles.padel}>
      <div className={styles.padel__header}>
        <div className={styles['padel__title-group']}>
          <span className={styles.padel__badge}>
            Demo Interactiva · Cada club recibe su propia WebApp
          </span>
          <h3 className={styles.padel__title}>
            {bizLogo && (
              <img
                src={bizLogo}
                alt={bizName}
                style={{ height: '28px', verticalAlign: 'middle', marginRight: '8px', borderRadius: '6px' }}
              />
            )}
            {bizName}
          </h3>
          <span className={styles.box__subtitle}>Powered by KSM Padel Club</span>
        </div>

        <div className={styles.padel__tabs}>
          <button
            type="button"
            onClick={() => setView('player')}
            className={`${styles.padel__tab} ${view === 'player' ? styles['padel__tab--active'] : ''}`}
          >
            Vista Jugador
          </button>
          <button
            type="button"
            onClick={() => setView('admin')}
            className={`${styles.padel__tab} ${view === 'admin' ? styles['padel__tab--active'] : ''}`}
          >
            Vista Dueño (Admin)
          </button>
        </div>
      </div>

      {view === 'admin' && adminUnlocked && (
        <div className={styles.kpis}>
          <div className={styles.kpi}>
            <span className={styles.kpi__label}>Ingresos Canchas (Hoy)</span>
            <strong className={`${styles.kpi__value} ${styles['kpi__value--accent']}`}>
              \${courtIncome.toLocaleString('es-AR')}
            </strong>
          </div>
          <div className={styles.kpi}>
            <span className={styles.kpi__label}>Ingresos Bar / Paletas</span>
            <strong className={styles.kpi__value}>\${barIncome.toLocaleString('es-AR')}</strong>
          </div>
          <div className={styles.kpi}>
            <span className={styles.kpi__label}>Por Cobrar (Señas/Deudas)</span>
            <strong className={styles.kpi__value}>
              \${(courtDebt + barDebt).toLocaleString('es-AR')}
            </strong>
          </div>
          <div className={styles.kpi}>
            <span className={styles.kpi__label}>Ocupación del Club</span>
            <strong className={styles.kpi__value}>{occupancyPct}%</strong>
          </div>
        </div>
      )}

      {view === 'admin' && !adminUnlocked ? (
        <div className={styles.box}>
          <h4 className={styles.box__title}>Acceso Administrador del Club (Clave KSM)</h4>
          <p className={styles.box__subtitle}>
            Tu HWID: <strong>{hwid}</strong>. Ingresa tu clave KSM (o PIN demo <strong>1234</strong>
            ) para gestionar la grilla, señas y caja.
          </p>
          <form onSubmit={unlockAdmin} className={styles['form-row']}>
            <input
              type="password"
              placeholder="Clave KSM o PIN"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className={styles.input}
            />
            <button type="submit" className={styles.btn}>
              Entrar
            </button>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                `Hola Saul! Solicito clave Admin para KSM Padel Club.\nHWID: ${hwid}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className={`${styles.btn} ${styles['btn--wa']}`}
            >
              Solicitar Clave por WhatsApp
            </a>
          </form>
        </div>
      ) : (
        <>
          <div className={styles.legend}>
            <span className={styles.legend__item}>
              <span className={`${styles.legend__dot} ${styles['legend__dot--libre']}`} /> Libre
            </span>
            <span className={styles.legend__item}>
              <span className={`${styles.legend__dot} ${styles['legend__dot--reservado']}`} />{' '}
              Reservado (sin seña)
            </span>
            <span className={styles.legend__item}>
              <span className={`${styles.legend__dot} ${styles['legend__dot--senado']}`} /> Señado
              (50%)
            </span>
            <span className={styles.legend__item}>
              <span className={`${styles.legend__dot} ${styles['legend__dot--pagado']}`} /> Pagado
              (100%)
            </span>
            <span className={styles.legend__item}>
              <span className={`${styles.legend__dot} ${styles['legend__dot--fijo']}`} /> Turno Fijo
              (Semanal)
            </span>
          </div>

          {view === 'admin' && (
            <div className={styles['form-row']}>
              <input
                type="text"
                placeholder="Nombre del club"
                value={bizName}
                onChange={(e) => {
                  setBizName(e.target.value);
                  localStorage.setItem('ksm_padel_biz_name', e.target.value);
                }}
                className={styles.input}
              />
              <input
                type="url"
                placeholder="URL del logo (opcional)"
                value={bizLogo}
                onChange={(e) => {
                  setBizLogo(e.target.value);
                  localStorage.setItem('ksm_padel_biz_logo', e.target.value);
                }}
                className={styles.input}
              />
              <input
                type="number"
                min={1}
                max={12}
                value={courtCount}
                onChange={(e) =>
                  setCourtCount(Math.max(1, Math.min(12, Number(e.target.value) || 1)))
                }
                className={styles.input}
                aria-label="Cantidad de canchas"
              />
              <input
                type="text"
                placeholder="Nombre para nuevas reservas (ej: Carlos T.)"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                className={styles.input}
              />
            </div>
          )}

          <div className={styles['grid-wrap']}>
            <table className={styles['court-table']}>
              <thead>
                <tr>
                  <th>Hora</th>
                  {courts.map((court) => (
                    <th key={court}>{court}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HOURS.map((hour) => (
                  <tr key={hour}>
                    <td className={styles['court-table__hour']}>{hour}</td>
                    {courts.map((court) => {
                      const key = `${court}-${hour}`;
                      const booking = bookings[key];
                      const statusClass = booking ? styles[`cell-btn--${booking.status}`] : '';

                      return (
                        <td key={key}>
                          <button
                            type="button"
                            onClick={() =>
                              view === 'admin' ? cycleBooking(court, hour) : reserveSlot(court, hour)
                            }
                            className={`${styles['cell-btn']} ${statusClass}`}
                          >
                            {booking ? (
                              <>
                                <span className={styles['cell-btn__name']}>{booking.player}</span>
                                <span className={styles['cell-btn__meta']}>
                                  {STATUS_LABEL[booking.status]}
                                </span>
                              </>
                            ) : (
                              <span>Libre</span>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {view === 'player' ? (
            <div className={styles.box}>
              <h4 className={styles.box__title}>Tablero &ldquo;Falta 1&rdquo;</h4>
              <p className={styles.box__subtitle}>Súmate a un partido abierto o publica el tuyo.</p>
              <div className={styles.list}>
                {matches.map((m) => (
                  <div key={m.id} className={styles['list-item']}>
                    <span>{m.info}</span>
                    <button type="button" onClick={() => joinMatch(m.info)} className={styles.btn}>
                      Me sumo
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={addMatch} className={styles['form-row']}>
                <input
                  type="text"
                  placeholder="Ej: Hoy 21hs · C1 · 6ta · Falta 1"
                  value={newMatchText}
                  onChange={(e) => setNewMatchText(e.target.value)}
                  className={styles.input}
                />
                <button type="submit" className={styles.btn}>
                  Publicar
                </button>
              </form>
            </div>
          ) : (
            <div className={styles.padel__grid}>
              <div className={styles.box}>
                <h4 className={styles.box__title}>Reservas, Señas y Recordatorios</h4>
                <p className={styles.box__subtitle}>
                  Envía recordatorios por WhatsApp en 1 clic a cada jugador.
                </p>
                <div className={styles.list}>
                  {bookingEntries.map(([key, b]) => {
                    const [court, hour] = key.split('-');
                    return (
                      <div key={key} className={styles['list-item']}>
                        <div className={styles['list-item__info']}>
                          <strong>
                            {b.player} ({court} · {hour})
                          </strong>
                          <span>
                            {STATUS_LABEL[b.status]} {b.fixed ? '· Abono semanal' : ''}
                          </span>
                        </div>
                        <div className={styles['list-item__actions']}>
                          <button
                            type="button"
                            onClick={() => sendReminder(court, hour, b.player)}
                            className={`${styles.btn} ${styles['btn--wa']}`}
                          >
                            Recordar WhatsApp
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className={styles.box}>
                <h4 className={styles.box__title}>Bar / Alquiler de Paletas</h4>
                <form onSubmit={addBarItem} className={styles['form-row']}>
                  <input
                    type="text"
                    placeholder="Concepto (ej: 2 Aguas + Paleta)"
                    value={barConcept}
                    onChange={(e) => setBarConcept(e.target.value)}
                    className={styles.input}
                  />
                  <input
                    type="number"
                    placeholder="Monto"
                    value={barAmount}
                    onChange={(e) => setBarAmount(e.target.value)}
                    className={styles.input}
                  />
                  <button type="submit" className={styles.btn}>
                    Registrar
                  </button>
                </form>
                <div className={styles.list}>
                  {barItems.map((item) => (
                    <div key={item.id} className={styles['list-item']}>
                      <span>
                        {item.concept} {!item.paid ? '(Debe)' : ''}
                      </span>
                      <strong>\${item.amount.toLocaleString('es-AR')}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.box}>
                <h4 className={styles.box__title}>Torneo Americano</h4>
                <p className={styles.box__subtitle}>
                  Ingresa al menos 4 jugadores separados por coma para armar cruces.
                </p>
                <div className={styles['form-row']}>
                  <input
                    type="text"
                    value={playersText}
                    onChange={(e) => setPlayersText(e.target.value)}
                    className={styles.input}
                  />
                  <button type="button" onClick={generateAmericano} className={styles.btn}>
                    Armar Cruces
                  </button>
                </div>
                {rounds.length > 0 && (
                  <div className={styles.list}>
                    {rounds.map((r) => (
                      <div key={r} className={styles['list-item']}>
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
