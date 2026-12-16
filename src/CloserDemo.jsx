import { useState } from 'react';
import styles from './CloserDemo.module.css';

const WHATSAPP_NUMBER = '5491166508379';

export default function CloserDemo() {
  const [view, setView] = useState('client'); // 'client' | 'admin'
  const [bizName, setBizName] = useState(
    () => localStorage.getItem('ksm_closer_biz') || 'Mi Negocio'
  );
  const [bizLogo, setBizLogo] = useState(() => localStorage.getItem('ksm_closer_logo') || '');
  const [offerText, setOfferText] = useState(
    () =>
      localStorage.getItem('ksm_closer_offer') ||
      'Sistema completo listo para usar en 24hs con soporte incluido.'
  );
  const [priceText, setPriceText] = useState(
    () => localStorage.getItem('ksm_closer_price') || '$15.000 ARS (pago único) o $8.500 ARS/mes'
  );
  const [customFaqs, setCustomFaqs] = useState(() => {
    try {
      const saved = localStorage.getItem('ksm_closer_faqs');
      return saved
        ? JSON.parse(saved)
        : [
            { id: 1, keyword: 'horario', answer: 'Atendemos de lunes a sábado de 9 a 20hs.' },
            { id: 2, keyword: 'garantia', answer: 'Tienes soporte incluido y garantía de funcionamiento.' },
          ];
    } catch {
      return [];
    }
  });
  const [newKeyword, setNewKeyword] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [listening, setListening] = useState(false);
  const [copiedIframe, setCopiedIframe] = useState(false);

  const iframeSnippet = `<iframe src="https://microapps.ksmservicios.com.ar/?demo=closer" width="100%" height="560" style="border:none;border-radius:16px;" allow="microphone"></iframe>`;

  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'bot',
      text: `¡Hola! Soy el asistente de ${bizName}. ¿Te cuento nuestra oferta o tienes alguna duda?`,
    },
  ]);
  const [input, setInput] = useState('');

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const val = String(reader.result || '');
      setBizLogo(val);
      localStorage.setItem('ksm_closer_logo', val);
    };
    reader.readAsDataURL(file);
  };

  const speak = (text) => {
    if (!voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'es-AR';
    window.speechSynthesis.speak(utter);
  };

  const buildReply = (q) => {
    const lower = q.toLowerCase();
    const matchedFaq = customFaqs.find((f) => lower.includes(f.keyword.toLowerCase()));
    if (matchedFaq) return matchedFaq.answer;
    if (lower.includes('precio') || lower.includes('sale') || lower.includes('cuanto') || lower.includes('valor')) {
      return `El valor actual en ${bizName} es ${priceText}. ¿Te gustaría que te active el acceso ahora?`;
    }
    if (lower.includes('como funciona') || lower.includes('que incluye') || lower.includes('oferta')) {
      return `En ${bizName} te ofrecemos: ${offerText} Además puedes probarlo sin compromiso.`;
    }
    if (lower.includes('pago') || lower.includes('transferencia') || lower.includes('tarjeta')) {
      return `Aceptamos transferencia, MercadoPago o PayPal. Toca "Cerrar por WhatsApp" y te pasamos los datos al instante.`;
    }
    if (lower.includes('si') || lower.includes('quiero') || lower.includes('comprar') || lower.includes('contratar')) {
      return `¡Excelente! Toca el botón "Cerrar por WhatsApp" aquí abajo para finalizar tu alta en 1 minuto.`;
    }
    return `En ${bizName} tenemos esto para ti: ${offerText} Su valor es ${priceText}. ¿Quieres consultar por formas de pago o activar hoy?`;
  };

  const sendMessage = (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean) return;
    const userMsg = { id: Date.now(), from: 'user', text: clean };
    const replyText = buildReply(clean);
    const botMsg = { id: Date.now() + 1, from: 'bot', text: replyText };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
    speak(replyText);
  };

  const startVoiceInput = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('Tu navegador no soporta dictado por voz. Escribe tu consulta abajo.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'es-AR';
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (e) => {
      const transcript = e.results[0]?.[0]?.transcript || '';
      setListening(false);
      if (transcript) sendMessage(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  return (
    <div className={styles.closer}>
      <div className={styles.closer__header}>
        <div>
          <h3 className={styles.closer__title}>
            {bizLogo && (
              <img
                src={bizLogo}
                alt={bizName}
                style={{
                  height: '28px',
                  verticalAlign: 'middle',
                  marginRight: '8px',
                  borderRadius: '6px',
                }}
              />
            )}
            {bizName} — Asistente Cerrador
          </h3>
          <p className={styles.closer__subtitle}>Powered by KSM Closer Client · Audio y Texto</p>
        </div>

        <div className={styles.closer__tabs}>
          <button
            type="button"
            onClick={() => setView('client')}
            className={`${styles.closer__tab} ${view === 'client' ? styles['closer__tab--active'] : ''}`}
          >
            Vista Prospecto
          </button>
          <button
            type="button"
            onClick={() => setView('admin')}
            className={`${styles.closer__tab} ${view === 'admin' ? styles['closer__tab--active'] : ''}`}
          >
            Configurar Oferta (Admin)
          </button>
        </div>
      </div>

      {view === 'admin' ? (
        <div className={styles.box}>
          <input
            type="text"
            placeholder="Nombre de tu negocio"
            value={bizName}
            onChange={(e) => {
              setBizName(e.target.value);
              localStorage.setItem('ksm_closer_biz', e.target.value);
            }}
            className={styles.input}
          />
          <input
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className={styles.input}
          />
          <textarea
            placeholder="Describe tu oferta principal"
            value={offerText}
            onChange={(e) => {
              setOfferText(e.target.value);
              localStorage.setItem('ksm_closer_offer', e.target.value);
            }}
            className={styles.textarea}
          />
          <input
            type="text"
            placeholder="Precio y modalidad"
            value={priceText}
            onChange={(e) => {
              setPriceText(e.target.value);
              localStorage.setItem('ksm_closer_price', e.target.value);
            }}
            className={styles.input}
          />

          <p className={styles.closer__subtitle}>
            <strong>Respuestas personalizadas (Palabra clave → Respuesta):</strong>
          </p>
          <div className={styles['form-row']}>
            <input
              type="text"
              placeholder="Palabra clave (ej: envio)"
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              className={styles.input}
            />
            <input
              type="text"
              placeholder="Respuesta del asistente"
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              className={styles.input}
            />
            <button
              type="button"
              onClick={() => {
                if (!newKeyword.trim() || !newAnswer.trim()) return;
                const updated = [
                  ...customFaqs,
                  { id: Date.now(), keyword: newKeyword.trim(), answer: newAnswer.trim() },
                ];
                setCustomFaqs(updated);
                localStorage.setItem('ksm_closer_faqs', JSON.stringify(updated));
                setNewKeyword('');
                setNewAnswer('');
              }}
              className={styles.btn}
            >
              + Agregar
            </button>
          </div>
          {customFaqs.map((f) => (
            <div key={f.id} className={styles['form-row']}>
              <span className={styles.closer__subtitle}>
                <strong>{f.keyword}:</strong> {f.answer}
              </span>
              <button
                type="button"
                onClick={() => {
                  const updated = customFaqs.filter((item) => item.id !== f.id);
                  setCustomFaqs(updated);
                  localStorage.setItem('ksm_closer_faqs', JSON.stringify(updated));
                }}
                className={`${styles.btn} ${styles['btn--secondary']}`}
              >
                Quitar
              </button>
            </div>
          ))}

          <p className={styles.closer__subtitle}>
            <strong>Código Iframe para insertar en tu web:</strong>
          </p>
          <textarea readOnly value={iframeSnippet} className={styles.textarea} />
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(iframeSnippet);
              setCopiedIframe(true);
              setTimeout(() => setCopiedIframe(false), 2000);
            }}
            className={styles.btn}
          >
            {copiedIframe ? '✓ Código Iframe copiado' : 'Copiar código Iframe'}
          </button>
        </div>
      ) : (
        <>
          <div className={styles['chat-box']}>
            {messages.map((m) => (
              <div
                key={m.id}
                className={`${styles.msg} ${m.from === 'bot' ? styles['msg--bot'] : styles['msg--user']}`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className={styles['form-row']}>
            <input
              type="text"
              placeholder="Escribe tu pregunta (ej: ¿Cuál es el precio?)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              className={styles.input}
            />
            <button type="button" onClick={() => sendMessage()} className={styles.btn}>
              Enviar
            </button>
            <button
              type="button"
              onClick={startVoiceInput}
              className={`${styles.btn} ${styles['btn--secondary']}`}
            >
              {listening ? '🎙️ Escuchando...' : '🎙️ Hablar'}
            </button>
            <button
              type="button"
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`${styles.btn} ${styles['btn--secondary']}`}
            >
              {voiceEnabled ? '🔊 Voz ON' : '🔇 Voz OFF'}
            </button>
          </div>

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              `Hola! Estuve hablando con el asistente de ${bizName} y quiero contratar la oferta (${priceText}).`
            )}`}
            target="_blank"
            rel="noreferrer"
            className={styles.btn}
            style={{ textAlign: 'center' }}
          >
            Cerrar Compra por WhatsApp
          </a>
        </>
      )}
    </div>
  );
}
