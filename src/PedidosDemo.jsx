import { useState, useEffect } from 'react';
import styles from './PedidosDemo.module.css';
import { supabase } from './supabase.js';

const WHATSAPP_NUMBER = '5491166508379';
const DEMO_PIN = '1234';

const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: 'Doble Cheese Burger',
    category: 'Hamburguesas',
    price: 9500,
    emoji: '🍔',
    desc: 'Doble medallón smash, cheddar, cebolla caramelizada y papas.',
    available: true,
  },
  {
    id: 2,
    name: 'Pizza Muzzarella Grande',
    category: 'Pizzas',
    price: 11000,
    emoji: '🍕',
    desc: '8 porciones, salsa casera, muzzarella y aceitunas.',
    available: true,
  },
  {
    id: 3,
    name: 'Papas con Cheddar',
    category: 'Hamburguesas',
    price: 5500,
    emoji: '🍟',
    desc: 'Porción abundante con cheddar fundido y verdeo.',
    available: true,
  },
  {
    id: 4,
    name: 'Coca-Cola 1.5L',
    category: 'Bebidas',
    price: 3800,
    emoji: '🥤',
    desc: 'Bien fría.',
    available: true,
  },
];

const CATEGORIES = ['Todas', 'Hamburguesas', 'Pizzas', 'Bebidas'];

export default function PedidosDemo({ hwid = 'KSM-DEMO01' }) {
  const [view, setView] = useState('client'); // 'client' | 'admin'
  const [pinInput, setPinInput] = useState('');
  const [adminUnlocked, setAdminUnlocked] = useState(false);

  const [isOpen, setIsOpen] = useState(true);
  const [deliveryCost, setDeliveryCost] = useState(1500);
  const [bizName, setBizName] = useState(() => localStorage.getItem('ksm_pedidos_biz_name') || 'Mi Local');
  const [bizLogo, setBizLogo] = useState(() => localStorage.getItem('ksm_pedidos_biz_logo') || '');
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [activeCat, setActiveCat] = useState('Todas');

  const [cart, setCart] = useState([]);
  const [deliveryMode, setDeliveryMode] = useState('delivery'); // 'delivery' | 'retiro'
  const [paymentMethod, setPaymentMethod] = useState('Transferencia');
  const [address, setAddress] = useState('');
  const [orderSentMsg, setOrderSentMsg] = useState('');
  const [clientChatInput, setClientChatInput] = useState('');
  const [adminChatMap, setAdminChatMap] = useState({});
  const [lastOrderId, setLastOrderId] = useState(() => {
    try {
      return Number(localStorage.getItem('ksm_last_order_id')) || null;
    } catch {
      return null;
    }
  });
  const [orders, setOrders] = useState([]);
  const [syncError, setSyncError] = useState('');

  const fetchSupabaseState = async () => {
    try {
      const [cfgRes, ordRes] = await Promise.all([
        supabase.from('pedidos_config').select('*').eq('id', 'default').maybeSingle(),
        supabase.from('pedidos_orders').select('*').order('id', { ascending: false }),
      ]);
      if (cfgRes.error || ordRes.error) {
        setSyncError(
          `Error Supabase: ${cfgRes.error?.message || ordRes.error?.message || 'Verifica el SQL'}`
        );
        return;
      }
      setSyncError('');
      if (cfgRes.data) {
        setIsOpen(Boolean(cfgRes.data.is_open));
        setDeliveryCost(Number(cfgRes.data.delivery_cost) || 0);
      }
      if (Array.isArray(ordRes.data)) setOrders(ordRes.data);
    } catch {
      setSyncError('Sin conexión con Supabase.');
    }
  };

  useEffect(() => {
    fetchSupabaseState();
    const timer = setInterval(fetchSupabaseState, 5000);
    return () => clearInterval(timer);
  }, []);

  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newCat, setNewCat] = useState('Hamburguesas');

  const filteredProducts =
    activeCat === 'Todas' ? products : products.filter((p) => p.category === activeCat);

  const addToCart = (prod) => {
    if (!prod.available || !isOpen) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === prod.id);
      if (existing) {
        return prev.map((item) => (item.id === prod.id ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { ...prod, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shipping = deliveryMode === 'delivery' && cart.length > 0 ? deliveryCost : 0;
  const total = subtotal + shipping;

  const sendOrderInsideApp = async () => {
    if (cart.length === 0 || !isOpen) return;
    const newOrder = {
      id: Date.now(),
      time: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
      items: cart.map((i) => `${i.qty}x ${i.name}`).join(', '),
      mode: deliveryMode === 'delivery' ? `Delivery (${address.trim() || 'Sin dir.'})` : 'Retiro',
      payment: paymentMethod,
      total,
      status: 'Pendiente',
    };
    setOrders((prev) => [newOrder, ...prev]);
    setLastOrderId(newOrder.id);
    try {
      localStorage.setItem('ksm_last_order_id', String(newOrder.id));
    } catch {
      // Ignorar
    }
    setCart([]);
    setOrderSentMsg('✓ Pedido enviado al local.');
    setTimeout(() => setOrderSentMsg(''), 4000);

    try {
      await supabase.from('pedidos_orders').insert(newOrder);
    } catch {
      // Ignorar
    }
  };

  const advanceOrderStatus = async (orderId) => {
    const nextMap = {
      Pendiente: 'En preparación',
      'En preparación': 'Enviado',
      Enviado: 'Enviado',
    };
    const target = orders.find((o) => o.id === orderId);
    const nextStatus = nextMap[target?.status] || 'Enviado';
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));

    try {
      await supabase.from('pedidos_orders').update({ status: nextStatus }).eq('id', orderId);
    } catch {
      // Ignorar
    }
  };

  const deleteOrder = async (orderId) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    try {
      await supabase.from('pedidos_orders').delete().eq('id', orderId);
    } catch {
      // Ignorar
    }
  };

  const sendChatMessage = async (orderId, sender, text, currentChat = '') => {
    const clean = text.trim();
    if (!clean) return;
    const nextChat = currentChat ? `${currentChat}\n${sender}: ${clean}` : `${sender}: ${clean}`;
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, chat: nextChat } : o)));
    try {
      await supabase.from('pedidos_orders').update({ chat: nextChat }).eq('id', orderId);
    } catch {
      // Ignorar
    }
  };

  const toggleOpenStore = async () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    try {
      await supabase
        .from('pedidos_config')
        .upsert({ id: 'default', is_open: nextOpen, delivery_cost: deliveryCost });
    } catch {
      // Ignorar
    }
  };

  const exportShiftPdf = () => {
    const today = new Date().toLocaleDateString('es-AR');
    const totalDay = orders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);
    const totalCash = orders
      .filter((o) => o.payment === 'Efectivo')
      .reduce((acc, o) => acc + (Number(o.total) || 0), 0);
    const totalTransf = orders
      .filter((o) => o.payment === 'Transferencia')
      .reduce((acc, o) => acc + (Number(o.total) || 0), 0);

    const rows = orders
      .map(
        (o) =>
          `<tr>
            <td>${o.time || '-'}</td>
            <td>${o.items || '-'}</td>
            <td>${o.mode || '-'}</td>
            <td>${o.payment || '-'}</td>
            <td>$${Number(o.total || 0).toLocaleString('es-AR')}</td>
          </tr>`
      )
      .join('');

    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Cierre de Turno - ${today}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
            h1 { margin-bottom: 4px; }
            table { width: 100%; border-collapse: collapse; margin: 16px 0; }
            th, td { border: 1px solid #ccc; padding: 8px; text-align: left; font-size: 13px; }
            th { background: #f3f4f6; }
            .totals { margin-top: 16px; font-size: 15px; line-height: 1.6; }
          </style>
        </head>
        <body>
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
            ${bizLogo ? `<img src="${bizLogo}" style="height:48px;width:auto;border-radius:8px;" />` : ''}
            <div>
              <h1 style="margin:0;">${bizName}</h1>
              <small style="color:#666;">Cierre de Turno · Powered by KSM Pedidos</small>
            </div>
          </div>
          <p>Fecha: ${today} · Operaciones: ${orders.length}</p>
          <table>
            <thead>
              <tr><th>Hora</th><th>Detalle</th><th>Modalidad</th><th>Pago</th><th>Total</th></tr>
            </thead>
            <tbody>${rows || '<tr><td colspan="5">Sin operaciones</td></tr>'}</tbody>
          </table>
          <div class="totals">
            <div>Efectivo: <strong>$${totalCash.toLocaleString('es-AR')}</strong></div>
            <div>Transferencia: <strong>$${totalTransf.toLocaleString('es-AR')}</strong></div>
            <div>TOTAL DEL DÍA: <strong>$${totalDay.toLocaleString('es-AR')}</strong></div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const unlockAdmin = (e) => {
    e.preventDefault();
    const clean = pinInput.trim().toUpperCase();
    if (clean === DEMO_PIN || clean === 'KSM-PEDIDOS-2026' || clean.startsWith('KSM-KSMPEDIDOS-')) {
      setAdminUnlocked(true);
      setPinInput('');
    }
  };

  const toggleStock = (id) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, available: !p.available } : p)));
  };

  const addProduct = (e) => {
    e.preventDefault();
    const priceNum = Number(newPrice);
    if (!newName.trim() || !priceNum) return;
    setProducts((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: newName.trim(),
        category: newCat,
        price: priceNum,
        emoji: '🍽️',
        desc: 'Agregado desde el panel del dueño.',
        available: true,
      },
    ]);
    setNewName('');
    setNewPrice('');
  };

  return (
    <div className={styles.pedidos}>
      <div className={styles.pedidos__header}>
        <div className={styles['pedidos__title-group']}>
          <span
            className={`${styles.pedidos__status} ${
              isOpen ? styles['pedidos__status--open'] : styles['pedidos__status--closed']
            }`}
          >
            {isOpen ? '🟢 Abierto ahora · Pedidos en vivo' : '🔴 Cerrado temporalmente'}
          </span>
          <h3 className={styles.pedidos__title}>
            {bizLogo && (
              <img
                src={bizLogo}
                alt={bizName}
                style={{ height: '28px', verticalAlign: 'middle', marginRight: '8px', borderRadius: '6px' }}
              />
            )}
            {bizName}
          </h3>
          <span className={styles.product__desc}>Powered by KSM Pedidos</span>
        </div>

        <div className={styles.pedidos__tabs}>
          <button
            type="button"
            onClick={() => setView('client')}
            className={`${styles.pedidos__tab} ${view === 'client' ? styles['pedidos__tab--active'] : ''}`}
          >
            Vista Cliente
          </button>
          <button
            type="button"
            onClick={() => setView('admin')}
            className={`${styles.pedidos__tab} ${view === 'admin' ? styles['pedidos__tab--active'] : ''}`}
          >
            Vista Dueño (Admin)
          </button>
        </div>
      </div>

      {view === 'admin' && !adminUnlocked ? (
        <div className={styles.cart}>
          <h4 className={styles.cart__title}>Acceso Dueño (Clave KSM)</h4>
          <p className={styles.product__desc}>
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
                `Hola Saul! Solicito clave Admin para KSM Pedidos.\nHWID: ${hwid}`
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
        <div className={styles.cart}>
          <div className={styles['form-row']}>
            <input
              type="text"
              placeholder="Nombre de tu local"
              value={bizName}
              onChange={(e) => {
                setBizName(e.target.value);
                localStorage.setItem('ksm_pedidos_biz_name', e.target.value);
              }}
              className={styles.input}
            />
            <input
              type="url"
              placeholder="URL de tu logo (opcional)"
              value={bizLogo}
              onChange={(e) => {
                setBizLogo(e.target.value);
                localStorage.setItem('ksm_pedidos_biz_logo', e.target.value);
              }}
              className={styles.input}
            />
          </div>

          <div className={styles['form-row']}>
            <button type="button" onClick={toggleOpenStore} className={styles.btn}>
              {isOpen ? 'Cerrar Local Ahora' : 'Abrir Local Ahora'}
            </button>
            <button
              type="button"
              onClick={exportShiftPdf}
              className={`${styles.btn} ${styles['btn--secondary']}`}
            >
              📄 Cierre de Turno (PDF)
            </button>
            <input
              type="number"
              value={deliveryCost}
              onChange={(e) => setDeliveryCost(Number(e.target.value) || 0)}
              className={styles.input}
              placeholder="Costo Delivery"
            />
          </div>

          <form onSubmit={addProduct} className={styles['form-row']}>
            <input
              type="text"
              placeholder="Nuevo producto"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className={styles.input}
            />
            <input
              type="number"
              placeholder="Precio"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className={styles.input}
            />
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              className={styles.select}
            >
              <option value="Hamburguesas">Hamburguesas</option>
              <option value="Pizzas">Pizzas</option>
              <option value="Bebidas">Bebidas</option>
            </select>
            <button type="submit" className={styles.btn}>
              Agregar
            </button>
          </form>

          <div className={styles['orders-box']}>
            <h4 className={styles.cart__title}>🔔 Órdenes Recibidas ({orders.length})</h4>
            {syncError && <p className={styles.product__desc}>{syncError}</p>}
            {orders.length === 0 ? (
              <p className={styles.product__desc}>Todavía no hay pedidos nuevos.</p>
            ) : (
              orders.map((o) => (
                <div key={o.id} className={styles['order-card']}>
                  <div className={styles['order-card__info']}>
                    <strong>
                      {o.time} · \${Number(o.total).toLocaleString('es-AR')} — {o.items}
                    </strong>
                    <span className={styles['order-card__meta']}>
                      {o.mode} · Pago: {o.payment}
                    </span>
                    {o.chat && (
                      <pre className={styles['order-card__meta']} style={{ whiteSpace: 'pre-wrap' }}>
                        {o.chat}
                      </pre>
                    )}
                    <div className={styles['form-row']}>
                      <input
                        type="text"
                        placeholder="Mensaje al cliente..."
                        value={adminChatMap[o.id] || ''}
                        onChange={(e) =>
                          setAdminChatMap((prev) => ({ ...prev, [o.id]: e.target.value }))
                        }
                        className={styles.input}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          sendChatMessage(o.id, 'Local', adminChatMap[o.id] || '', o.chat || '');
                          setAdminChatMap((prev) => ({ ...prev, [o.id]: '' }));
                        }}
                        className={`${styles.btn} ${styles['btn--secondary']}`}
                      >
                        Enviar
                      </button>
                    </div>
                  </div>
                  <div className={styles['form-row']}>
                    <button
                      type="button"
                      onClick={() => advanceOrderStatus(o.id)}
                      className={styles.btn}
                    >
                      {o.status}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteOrder(o.id)}
                      className={`${styles.btn} ${styles['btn--secondary']}`}
                    >
                      🗑️ Anular
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className={styles.cart__list}>
            {products.map((p) => (
              <div key={p.id} className={styles.cart__item}>
                <span>
                  {p.emoji} {p.name} (\${p.price.toLocaleString('es-AR')})
                </span>
                <button
                  type="button"
                  onClick={() => toggleStock(p.id)}
                  className={`${styles.btn} ${styles['btn--secondary']}`}
                >
                  {p.available ? 'Disponible' : 'Sin stock'}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className={styles.pedidos__tabs}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`${styles.pedidos__tab} ${
                  activeCat === cat ? styles['pedidos__tab--active'] : ''
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className={styles.pedidos__layout}>
            <div className={styles['menu-grid']}>
              {filteredProducts.map((p) => (
                <article
                  key={p.id}
                  className={`${styles.product} ${!p.available ? styles['product--out'] : ''}`}
                >
                  <span className={styles.product__emoji}>{p.emoji}</span>
                  <h4 className={styles.product__name}>{p.name}</h4>
                  <p className={styles.product__desc}>{p.desc}</p>
                  <div className={styles.product__footer}>
                    <span className={styles.product__price}>
                      \${p.price.toLocaleString('es-AR')}
                    </span>
                    <button
                      type="button"
                      disabled={!p.available || !isOpen}
                      onClick={() => addToCart(p)}
                      className={styles.btn}
                    >
                      {p.available ? '+ Agregar' : 'Agotado'}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <aside className={styles.cart}>
              <h4 className={styles.cart__title}>Tu Pedido</h4>
              {cart.length === 0 ? (
                <p className={styles.product__desc}>Agrega productos del menú para armar tu pedido.</p>
              ) : (
                <div className={styles.cart__list}>
                  {cart.map((item) => (
                    <div key={item.id} className={styles.cart__item}>
                      <span>{item.name}</span>
                      <div className={styles.cart__qty}>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          className={`${styles.btn} ${styles['btn--secondary']}`}
                        >
                          -
                        </button>
                        <strong>{item.qty}</strong>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          className={`${styles.btn} ${styles['btn--secondary']}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <select
                value={deliveryMode}
                onChange={(e) => setDeliveryMode(e.target.value)}
                className={styles.select}
              >
                <option value="delivery">Delivery (+\${deliveryCost.toLocaleString('es-AR')})</option>
                <option value="retiro">Retiro en local (Gratis)</option>
              </select>

              {deliveryMode === 'delivery' && (
                <input
                  type="text"
                  placeholder="Tu dirección y entre calles"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={styles.input}
                />
              )}

              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className={styles.select}
              >
                <option value="Transferencia">Pago: Transferencia</option>
                <option value="Efectivo">Pago: Efectivo</option>
              </select>

              <p className={styles.cart__total}>Total: \${total.toLocaleString('es-AR')}</p>

              <button
                type="button"
                disabled={cart.length === 0 || !isOpen}
                onClick={sendOrderInsideApp}
                className={styles.btn}
              >
                Confirmar Pedido
              </button>
              {orderSentMsg && <p className={styles.product__desc}>{orderSentMsg}</p>}
              {(() => {
                const myOrder = lastOrderId && orders.find((o) => o.id === lastOrderId);
                if (!myOrder) return null;
                const isDeliv = String(myOrder.mode || '').startsWith('Delivery');
                return (
                  <div className={styles['orders-box']}>
                    <strong>Estado de tu pedido: {myOrder.status}</strong>
                    {isDeliv && (
                      <span className={styles['order-card__meta']}>
                        {myOrder.status === 'Enviado'
                          ? '🛵 En camino (demora aprox: 15-25 min)'
                          : '⏱️ Demora aprox. con delivery: 30-45 min'}
                      </span>
                    )}
                    {myOrder.chat && (
                      <pre className={styles['order-card__meta']} style={{ whiteSpace: 'pre-wrap' }}>
                        {myOrder.chat}
                      </pre>
                    )}
                    <div className={styles['form-row']}>
                      <input
                        type="text"
                        placeholder="Escribir mensaje al local..."
                        value={clientChatInput}
                        onChange={(e) => setClientChatInput(e.target.value)}
                        className={styles.input}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          sendChatMessage(
                            myOrder.id,
                            'Cliente',
                            clientChatInput,
                            myOrder.chat || ''
                          );
                          setClientChatInput('');
                        }}
                        className={`${styles.btn} ${styles['btn--secondary']}`}
                      >
                        Enviar
                      </button>
                    </div>
                  </div>
                );
              })()}
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
