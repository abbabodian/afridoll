import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useCart } from '../context/CartContext';
import { api, img } from '../api';
import { formatPrice } from '../utils';
import { IconCheck } from '../components/icons';

export default function Checkout() {
  const { t, lang, config } = useApp();
  const { items, subtotal, clear, lineKey } = useCart();
  const nav = useNavigate();

  const [form, setForm] = useState({
    customer_name: '', customer_email: '', customer_phone: '',
    address: '', city: '', country: 'Sénégal',
    shipping_zone: 'dakar', payment_method: 'Paiement en ligne', note: '',
  });
  const [promo, setPromo] = useState('');
  const [promoApplied, setPromoApplied] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (items.length === 0) nav('/boutique'); }, [items, nav]);

  const zones = config?.shipping_zones || {};
  const shippingFee = zones[form.shipping_zone]?.fee ?? 0;
  const discount = promoApplied ? Math.round(subtotal * promoApplied.percent / 100) : 0;
  const total = subtotal - discount + shippingFee;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const applyPromo = async () => {
    setPromoError('');
    try {
      const r = await api.validatePromo(promo);
      setPromoApplied(r);
    } catch (err) { setPromoApplied(null); setPromoError(err.message); }
  };

  const payOptions = [
    { v: 'Paiement en ligne', label: t('pay_online') },
    { v: 'À la livraison', label: t('pay_delivery') },
    { v: 'Virement bancaire', label: t('pay_transfer') },
  ];

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const order = await api.createOrder({
        ...form,
        promo_code: promoApplied?.code || '',
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity, length: i.length, color: i.color })),
      });
      clear();

      // Paiement en ligne → on initialise la passerelle et on redirige
      if (order.requires_payment) {
        const pay = await api.createPayment(order.reference);
        window.location.href = pay.checkout_url;
        return;
      }
      nav(`/confirmation/${order.reference}`);
    } catch (err) { setError(err.message); setLoading(false); }
  };

  return (
    <div className="container section-sm">
      <h1 className="h-sec" style={{ marginBottom: 30 }}>{t('checkout_title')}</h1>
      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={submit}>
        <div className="checkout-grid">
          <div>
            {/* Coordonnées */}
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ marginBottom: 18 }}>{t('contact_info')}</h3>
              <div className="form-row">
                <label>{t('full_name')} *</label>
                <input className="input" required value={form.customer_name} onChange={set('customer_name')} />
              </div>
              <div className="form-grid">
                <div className="form-row">
                  <label>{t('email')} *</label>
                  <input className="input" type="email" required value={form.customer_email} onChange={set('customer_email')} />
                </div>
                <div className="form-row">
                  <label>{t('phone')}</label>
                  <input className="input" value={form.customer_phone} onChange={set('customer_phone')} placeholder="+221…" />
                </div>
              </div>
            </div>

            {/* Livraison */}
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ marginBottom: 18 }}>{t('delivery_address')}</h3>
              <div className="form-row">
                <label>{t('address')}</label>
                <input className="input" value={form.address} onChange={set('address')} />
              </div>
              <div className="form-grid">
                <div className="form-row"><label>{t('city')}</label><input className="input" value={form.city} onChange={set('city')} /></div>
                <div className="form-row"><label>{t('country')}</label><input className="input" value={form.country} onChange={set('country')} /></div>
              </div>
              <div className="form-row">
                <label>{t('shipping_zone')}</label>
                <select className="input" value={form.shipping_zone} onChange={set('shipping_zone')}>
                  {Object.entries(zones).map(([k, z]) => (
                    <option key={k} value={k}>
                      {z[`label_${lang}`] || z.label_fr} — {formatPrice(z.fee)} ({z.days})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Paiement */}
            <div className="card">
              <h3 style={{ marginBottom: 18 }}>{t('payment_method')}</h3>
              {payOptions.map((o) => (
                <label key={o.v} className={`pay-opt ${form.payment_method === o.v ? 'active' : ''}`}>
                  <input type="radio" name="pay" checked={form.payment_method === o.v} onChange={() => setForm({ ...form, payment_method: o.v })} />
                  {o.label}
                </label>
              ))}
              <div className="form-row" style={{ marginTop: 16 }}>
                <label>{t('order_note')}</label>
                <textarea className="input" style={{ minHeight: 80 }} value={form.note} onChange={set('note')} />
              </div>
            </div>
          </div>

          {/* Récapitulatif */}
          <div className="summary-box">
            <div className="card">
              <h3 style={{ marginBottom: 16 }}>{t('order_summary')}</h3>
              {items.map((i) => (
                <div className="summary-item" key={lineKey(i)}>
                  <img src={img(i.image)} alt="" />
                  <div style={{ flex: 1, fontSize: '0.88rem' }}>
                    <strong>{i[`name_${lang}`] || i.name_fr}</strong><br />
                    <span style={{ color: 'var(--ink-60)' }}>
                      {i.length} {i.color && `· ${i.color}`} × {i.quantity}
                    </span>
                  </div>
                  <span style={{ fontWeight: 600 }}>{formatPrice(i.price * i.quantity)}</span>
                </div>
              ))}

              <div className="promo-row">
                <input className="input" placeholder={t('promo_code')} value={promo} onChange={(e) => setPromo(e.target.value)} />
                <button type="button" className="btn btn-outline" onClick={applyPromo}>{t('apply')}</button>
              </div>
              {promoApplied && <div className="alert alert-success" style={{ padding: '8px 12px', fontSize: '0.82rem' }}><IconCheck size={14} /> {promoApplied.code} (-{promoApplied.percent}%)</div>}
              {promoError && <div className="alert alert-error" style={{ padding: '8px 12px', fontSize: '0.82rem' }}>{promoError}</div>}

              <div style={{ marginTop: 10 }}>
                <div className="summary-line"><span>{t('subtotal')}</span><span>{formatPrice(subtotal)}</span></div>
                {discount > 0 && <div className="summary-line"><span>{t('discount')}</span><span style={{ color: '#2f6b47' }}>−{formatPrice(discount)}</span></div>}
                <div className="summary-line"><span>{t('shipping')}</span><span>{formatPrice(shippingFee)}</span></div>
                <div className="summary-line total"><span>{t('total')}</span><span>{formatPrice(total)}</span></div>
              </div>

              <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 16 }} disabled={loading}>
                {loading ? t('processing') : t('place_order')}
              </button>
              <Link to="/panier" className="btn btn-block" style={{ marginTop: 8 }}>← {t('cart')}</Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
