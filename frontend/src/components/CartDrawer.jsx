import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useCart } from '../context/CartContext';
import { img } from '../api';
import { formatPrice } from '../utils';
import { IconClose, IconBag } from './icons';

export default function CartDrawer() {
  const { t, lang } = useApp();
  const { items, open, setOpen, updateQty, removeItem, subtotal, lineKey } = useCart();
  const nav = useNavigate();

  const go = (path) => { setOpen(false); nav(path); };

  return (
    <>
      <div className={`drawer-overlay ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
        <div className="drawer-head">
          <h3>{t('cart')}</h3>
          <button className="icon-btn" onClick={() => setOpen(false)}><IconClose /></button>
        </div>

        {items.length === 0 ? (
          <div className="empty-cart">
            <IconBag size={48} />
            <p>{t('cart_empty')}</p>
            <button className="btn btn-outline" style={{ marginTop: 20 }} onClick={() => go('/boutique')}>
              {t('continue_shopping')}
            </button>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              {items.map((i) => {
                const key = lineKey(i);
                return (
                  <div className="cart-line" key={key}>
                    <img src={img(i.image)} alt="" />
                    <div className="cart-line-info">
                      <h4>{i[`name_${lang}`] || i.name_fr}</h4>
                      <div className="cart-line-meta">
                        {i.length && `${t('length')}: ${i.length}`}{i.length && i.color && ' · '}
                        {i.color && `${t('color')}: ${i.color}`}
                      </div>
                      <div className="cart-line-bottom">
                        <div className="qty-mini">
                          <button onClick={() => updateQty(key, i.quantity - 1)}>−</button>
                          <span>{i.quantity}</span>
                          <button onClick={() => updateQty(key, i.quantity + 1)}>+</button>
                        </div>
                        <div className="cart-line-price">{formatPrice(i.price * i.quantity)}</div>
                      </div>
                      <button className="cart-remove" onClick={() => removeItem(key)}>{t('remove')}</button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="drawer-foot">
              <div className="drawer-total">
                <span>{t('subtotal')}</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <button className="btn btn-primary btn-block btn-lg" onClick={() => go('/commande')}>
                {t('checkout')}
              </button>
              <button className="btn btn-block" style={{ marginTop: 8 }} onClick={() => go('/panier')}>
                {t('cart')}
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
