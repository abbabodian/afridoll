import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useCart } from '../context/CartContext';
import { img } from '../api';
import { formatPrice } from '../utils';
import { IconBag } from '../components/icons';

export default function Cart() {
  const { t, lang } = useApp();
  const { items, updateQty, removeItem, subtotal, lineKey } = useCart();
  const nav = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container section center">
        <IconBag size={56} style={{ margin: '0 auto 20px', color: 'var(--ink-45)' }} />
        <h2 className="h-sec" style={{ marginBottom: 10 }}>{t('cart_empty')}</h2>
        <Link to="/boutique" className="btn btn-primary btn-lg" style={{ marginTop: 16 }}>{t('continue_shopping')}</Link>
      </div>
    );
  }

  return (
    <div className="container section-sm">
      <h1 className="h-sec" style={{ marginBottom: 30 }}>{t('cart')}</h1>
      <div className="checkout-grid">
        <div>
          {items.map((i) => {
            const key = lineKey(i);
            return (
              <div className="summary-item" key={key} style={{ padding: '18px 0' }}>
                <img src={img(i.image)} alt="" style={{ width: 90, height: 112 }} />
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontFamily: 'var(--serif)', fontSize: '1.15rem' }}>{i[`name_${lang}`] || i.name_fr}</h4>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-60)', margin: '4px 0 10px' }}>
                    {i.length && `${t('length')}: ${i.length}`}{i.length && i.color && ' · '}{i.color && `${t('color')}: ${i.color}`}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div className="qty-mini">
                      <button onClick={() => updateQty(key, i.quantity - 1)}>−</button>
                      <span>{i.quantity}</span>
                      <button onClick={() => updateQty(key, i.quantity + 1)}>+</button>
                    </div>
                    <strong style={{ color: 'var(--cacao)' }}>{formatPrice(i.price * i.quantity)}</strong>
                  </div>
                  <button className="cart-remove" onClick={() => removeItem(key)}>{t('remove')}</button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="summary-box">
          <div className="card">
            <h3 style={{ marginBottom: 18 }}>{t('order_summary')}</h3>
            <div className="summary-line"><span>{t('subtotal')}</span><span>{formatPrice(subtotal)}</span></div>
            <div className="summary-line"><span>{t('shipping')}</span><span style={{ color: 'var(--ink-60)' }}>→ {t('checkout')}</span></div>
            <div className="summary-line total"><span>{t('total')}</span><span>{formatPrice(subtotal)}</span></div>
            <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 18 }} onClick={() => nav('/commande')}>
              {t('checkout')}
            </button>
            <Link to="/boutique" className="btn btn-block" style={{ marginTop: 8 }}>{t('continue_shopping')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
