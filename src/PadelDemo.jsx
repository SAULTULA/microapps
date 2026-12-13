import { useState } from 'react';
import styles from './PadelDemo.module.css';

const WHATSAPP_NUMBER = '5491166508379';
const DEMO_PIN = '1234';

const INITIAL_SLOTS = [
  { id: 'c1-18', label: 'C1 · 18:00', busy: false },
  { id: 'c1-19', label: 'C1 · 19:30', busy: true },
  { id: 'c1-21', label: 'C1 · 21:00', busy: false },
  { id: 'c2-18', label: 'C2 · 18:00', busy: false },
  { id: 'c2-19', label: 'C2 · 19:30', busy: false },
  { id: 'c2-21', label: 'C2 · 21:00', busy: true },
];

const INITIAL_MATCHES = [
  { id: 1, info: 'Hoy 20:00 · Cancha 2 · 5ta · Falta 1' },
  { id: 2, info: 'Mañana 19:00 · Cancha 1 · 6ta · Faltan 2' },
];

export default function PadelDemo() {
  const [view, setView] = useState('player'); // 'player' | 'admin'
  const [pinInput, setPinInput] = useState('');
  const [adminUnlocked, setAdminUnlocked] = useState(false);

  const [slots, setSlots] = useState(INITIAL_SLOTS);
  const [matches, setMatches] = useState(INITIAL_MATCHES);
  const [newMatchText, setNewMatchText] = useState('');

  const [cashItems, setCashItems] = useState([
    { id: 1, concept: 'Turno Cancha 1 (19:30)', amount: 24000 },
    { id: 2, concept: 'Alquiler 2 Paletas + Bebidas', amount: 8500 },
  ]);
  const [cashConcept, setCashConcept] = useState('');
  const [cashAmount, setCashAmount] = useState('');

  const [playersText, setPlayersText] = useState('Juan, Pedro, Lucas, Nico');
  const [rounds, setRounds] = useState([]);

  const reserveSlot = (slot) => {
    if (slot.busy) return;
    const msg = `Hola! Quiero reservar el turno *${slot.label}* en PadelApp Demo.`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const joinMatch = (info) => {
    const msg = `Hola! Me sumo al partido: *${info}*`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const addMatch = (e) => {
    e.preventDefault();
    if (!newMatchText.trim()) return;
    setMatches((prev) => [{ id: Date.now(), info: newMatchText.trim() }, ...prev]);
    setNewMatchText('');
  };

  const toggleSlotBusy = (id) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, busy: !s.busy } : s)));
  };

  const unlockAdmin = (e) => {
    e.preventDefault();
    if (pinInput === DEMO_PIN) {
      setAdminUnlocked(true);
      setPinInput('');
    }
  };

  const addCashItem = (e) => {
    e.preventDefault();
    const num = Number(cashAmount);
    if (!cashConcept.trim() || !num) return;
    setCashItems((prev) => [{ id: Date.now(), concept: cashConcept.trim(), amount: num }, ...prev]);
    setCashConcept('');
    setCashAmount('');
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

  const totalCash = cashItems.reduce((acc, item) => acc + item.amount, 0);

  return (
    <div className={styles.padel}>
      <div className={styles.padel__header}>
        <div className={styles['padel__title-group']}>
          <span className={styles.padel__badge}>Demo Interactiva · Cada club recibe su propia WebApp</span>
          <h3 className={styles.padel__title}>KSM Padel Club</h3>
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

      {view === 'player' ? (
        <div className={styles.padel__grid}>
          <div className={styles.box}>
            <h4 className={styles.box__title}>1. Turnero Rápido</h4>
            <p className={styles.box__subtitle}>
              Toca un horario libre para reservar directo por WhatsApp.
            </p>
            <div className={styles.slots}>
              {slots.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  disabled={slot.busy}
                  onClick={() => reserveSlot(slot)}
                  className={`${styles.slot} ${slot.busy ? styles['slot--busy'] : ''}`}
                >
                  {slot.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.box}>
            <h4 className={styles.box__title}>2. Tablero &ldquo;Falta 1&rdquo;</h4>
            <p className={styles.box__subtitle}>Súmate a un partido abierto o publica el tuyo.</p>
            <div className={styles['match-list']}>
              {matches.map((m) => (
                <div key={m.id} className={styles['match-item']}>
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
        </div>
      ) : !adminUnlocked ? (
        <div className={styles.box}>
          <h4 className={styles.box__title}>Acceso Administrador del Club</h4>
          <p className={styles.box__subtitle}>
            Ingresa el PIN de demostración (<strong>1234</strong>) para gestionar turnos, caja y
            torneos.
          </p>
          <form onSubmit={unlockAdmin} className={styles['form-row']}>
            <input
              type="password"
              placeholder="PIN (1234)"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className={styles.input}
            />
            <button type="submit" className={styles.btn}>
              Entrar
            </button>
          </form>
        </div>
      ) : (
        <div className={styles.padel__grid}>
          <div className={styles.box}>
            <h4 className={styles.box__title}>Gestión de Turnos</h4>
            <p className={styles.box__subtitle}>Toca un horario para marcarlo ocupado o libre.</p>
            <div className={styles.slots}>
              {slots.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => toggleSlotBusy(slot.id)}
                  className={`${styles.slot} ${slot.busy ? styles['slot--busy'] : ''}`}
                >
                  {slot.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.box}>
            <h4 className={styles.box__title}>Caja Rápida (Turnos + Bar)</h4>
            <p className={styles.total}>Total del día: \${totalCash.toLocaleString('es-AR')}</p>
            <form onSubmit={addCashItem} className={styles['form-row']}>
              <input
                type="text"
                placeholder="Concepto (ej: Cancha + 2 aguas)"
                value={cashConcept}
                onChange={(e) => setCashConcept(e.target.value)}
                className={styles.input}
              />
              <input
                type="number"
                placeholder="Monto"
                value={cashAmount}
                onChange={(e) => setCashAmount(e.target.value)}
                className={styles.input}
              />
              <button type="submit" className={styles.btn}>
                Registrar
              </button>
            </form>
            <div className={styles['match-list']}>
              {cashItems.slice(0, 3).map((item) => (
                <div key={item.id} className={styles['match-item']}>
                  <span>{item.concept}</span>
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
              <div className={styles['match-list']}>
                {rounds.map((r) => (
                  <div key={r} className={styles['match-item']}>
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
