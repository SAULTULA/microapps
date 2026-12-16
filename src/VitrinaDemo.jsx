import { useState, useEffect } from 'react';
import styles from './VitrinaDemo.module.css';
import { supabase } from './supabase.js';

const WHATSAPP_NUMBER = '5491166508379';
const DEMO_PIN = '1234';

const INITIAL_ITEMS = [
  {
    id: 1,
    name: 'Zapatillas Urbanas KSM',
    category: 'Calzado',
    price: 48000,
    desc: 'Talles del 38 al 44. Envíos a todo el país.',
    image_url: '',
    active: true,
  },
  {
    id: 2,
    name: 'Campera Rompeviento',
    category: 'Indumentaria',
    price: 62000,
    desc: 'Impermeable, liviana, colores negro y gris.',
    image_url: '',
    active: true,
  },
  {
    id: 3,
    name: 'Mochila Antirrobo USB',
    category: 'Accesorios',
    price: 35000,
    desc: 'Ideal notebook 15.6", puerto USB externo.',
    image_url: '',
    active: true,
  },
];

export default function VitrinaDemo({ hwid = 'KSM-DEMO01' }) {
  const [view, setView] = useState('client'); // 'client' | 'admin'
  const [pinInput, setPinInput] = useState('');
  const [adminUnlocked, setAdminUnlocked] = useState(false);

  const [items, setItems] = useState(INITIAL_ITEMS);
  const [bizName, setBizName] = useState(() => localStorage.getItem('ksm_vitrina_biz_name') || 'Mi Tienda');
  const [bizLogo, setBizLogo] = useState(() => localStorage.getItem('ksm_vitrina_biz_logo') || '');
  const [activeCat, setActiveCat] = useState('Todas');
  const [syncError, setSyncError] = useState('');

  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newImg, setNewImg] = useState('');

  const fetchItems = async () => {
    try {
      const { data, error } = await supabase
        .from('vitrina_products')
        .select('*')
        .order('id', { ascending: false });
      if (error) {
        setSyncError(`Supabase: ${error.message}`);
        return;
      }
      setSyncError('');
      if (Array.isArray(data) && data.length > 0) setItems(data);
    } catch {
      // Silencioso
    }
  };

  useEffect(() => {
    fetchItems();
    const timer = setInterval(fetchItems, 5000);
    return () => clearInterval(timer);
  }, []);

  const unlockAdmin = (e) => {
    e.preventDefault();
    const clean = pinInput.trim().toUpperCase();
    if (clean === DEMO_PIN || clean === 'KSM-VITRINA-2026' || clean.startsWith('KSM-KSMVITRINA-')) {
      setAdminUnlocked(true);
      setPinInput('');
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNewImg(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const addItem = async (e) => {
    e.preventDefault();
    const priceNum = Number(newPrice);
    if (!newName.trim() || !priceNum) return;
    const item = {
      id: Date.now(),
      name: newName.trim(),
      category: newCat.trim() || 'General',
      price: priceNum,
      desc: newDesc.trim() || 'Disponible para entrega inmediata.',
      image_url: newImg.trim(),
      active: true,
    };
    setItems((prev) => [item, ...prev]);
    setNewName('');
    setNewCat('');
    setNewPrice('');
    setNewDesc('');
    setNewImg('');
    try {
      await supabase.from('vitrina_products').insert(item);
    } catch {
      // Ignorar
    }
  };

  const toggleActive = async (id, current) => {
    const next = !current;
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, active: next } : i)));
    try {
      await supabase.from('vitrina_products').update({ active: next }).eq('id', id);
    } catch {
      // Ignorar
    }
  };

  const deleteItem = async (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    try {
      await supabase.from('vitrina_products').delete().eq('id', id);
    } catch {
      // Ignorar
    }
  };

  const categories = ['Todas', ...Array.from(new Set(items.map((i) => i.category)))];
  const visibleItems = items.filter(
    (i) => i.active && (activeCat === 'Todas' || i.category === activeCat)
  );

  return (
    <div className={styles.vitrina}>
      <div className={styles.vitrina__header}>
        <div>
          <h3 className={styles.vitrina__title}>
            {bizLogo && (
              <img
                src={bizLogo}
                alt={bizName}
                style={{ height: '28px', verticalAlign: 'middle', marginRight: '8px', borderRadius: '6px' }}
              />
            )}
            {bizName}
          </h3>
          <p className={styles.vitrina__subtitle}>Powered by KSM Vitrina</p>
        </div>

        <div className={styles.vitrina__tabs}>
          <button
            type="button"
            onClick={() => setView('client')}
            className={`${styles.vitrina__tab} ${view === 'client' ? styles['vitrina__tab--active'] : ''}`}
          >
            Vista Cliente
          </button>
          <button
            type="button"
            onClick={() => setView('admin')}
            className={`${styles.vitrina__tab} ${view === 'admin' ? styles['vitrina__tab--active'] : ''}`}
          >
            Vista Dueño (Admin)
          </button>
        </div>
      </div>

      {view === 'admin' && !adminUnlocked ? (
        <div className={styles.box}>
          <h4 className={styles.item__name}>Acceso Dueño (Clave KSM)</h4>
          <p className={styles.vitrina__subtitle}>
            Tu HWID: <strong>{hwid}</strong>. Ingresa tu clave KSM (o PIN demo <strong>1234</strong>
            ).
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
                `Hola Saul! Solicito clave Admin para KSM Vitrina.\nHWID: ${hwid}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className={`${styles.btn} ${styles['btn--secondary']}`}
            >
              Solicitar Clave por WhatsApp
            </a>
          </form>
        </div>
      ) : view === 'admin' ? (
        <div className={styles.box}>
          <h4 className={styles.item__name}>Personalizar Tienda y Agregar Producto</h4>
          <div className={styles['form-row']}>
            <input
              type="text"
              placeholder="Nombre de tu tienda"
              value={bizName}
              onChange={(e) => {
                setBizName(e.target.value);
                localStorage.setItem('ksm_vitrina_biz_name', e.target.value);
              }}
              className={styles.input}
            />
            <input
              type="url"
              placeholder="URL de tu logo (opcional)"
              value={bizLogo}
              onChange={(e) => {
                setBizLogo(e.target.value);
                localStorage.setItem('ksm_vitrina_biz_logo', e.target.value);
              }}
              className={styles.input}
            />
          </div>
          {syncError && <p className={styles.vitrina__subtitle}>{syncError}</p>}
          <form onSubmit={addItem} className={styles['form-row']}>
            <input
              type="text"
              placeholder="Nombre del producto"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className={styles.input}
            />
            <input
              type="text"
              placeholder="Categoría (ej: Calzado)"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              className={styles.input}
            />
            <input
              type="number"
              placeholder="Precio"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className={styles.input}
            />
            <input
              type="text"
              placeholder="Descripción corta"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className={styles.input}
            />
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className={styles.input}
            />
            <button type="submit" className={styles.btn}>
              + Publicar
            </button>
          </form>

          {items.map((item) => (
            <div key={item.id} className={styles['admin-row']}>
              <span>
                <strong>{item.name}</strong> ({item.category}) — \$
                {Number(item.price).toLocaleString('es-AR')}
              </span>
              <div className={styles['form-row']}>
                <button
                  type="button"
                  onClick={() => toggleActive(item.id, item.active)}
                  className={`${styles.btn} ${styles['btn--secondary']}`}
                >
                  {item.active ? 'Visible' : 'Oculto'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  className={`${styles.btn} ${styles['btn--secondary']}`}
                >
                  🗑️ Borrar
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className={styles.vitrina__tabs}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`${styles.vitrina__tab} ${
                  activeCat === cat ? styles['vitrina__tab--active'] : ''
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className={styles.vitrina__grid}>
            {visibleItems.map((item) => (
              <article key={item.id} className={styles.item}>
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name} className={styles.item__img} />
                ) : (
                  <div className={styles.item__emoji}>🛍️</div>
                )}
                <span className={styles.item__cat}>{item.category}</span>
                <h4 className={styles.item__name}>{item.name}</h4>
                <p className={styles.item__desc}>{item.desc}</p>
                <p className={styles.item__price}>\${Number(item.price).toLocaleString('es-AR')}</p>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    `Hola! Me interesa "${item.name}" (\$${Number(item.price).toLocaleString('es-AR')}) de la vitrina.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.btn}
                >
                  Consultar Producto
                </a>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
