import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../api';
import { formatPrice } from '../utils';
import { IconCheck } from '../components/icons';

export default function OrderConfirmation() {
  const { reference } = useParams();
  const { t } = useApp();
  const [order, setOrder] = useState(null);

  useEffect(() => { api.trackOrder(reference).then(setOrder).catch(() => {}); }, [reference]);

  return (
    <div className="container section center" style={{ maxWidth: 640 }}>
      <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#e6f2ea', color: '#2f6b47', display: 'grid', placeItems: 'center', margin: '0 auto 24px' }}>
        <IconCheck size={40} />
      </div>
      <h1 className="h-sec" style={{ marginBottom: 12 }}>{t('thank_you')}</h1>
      <p className="lead" style={{ marginBottom: 8 }}>{t('order_confirmed')}</p>
      <p style={{ marginBottom: 28 }}>
        {t('order_ref')} : <strong style={{ color: 'var(--cacao)', fontFamily: 'var(--serif)', fontSize: '1.2rem' }}>{reference}</strong>
      </p>

      {order && (
        <div className="card" style={{ textAlign: 'left', marginBottom: 24 }}>
          <div className="summary-line"><span>{t('subtotal')}</span><span>{formatPrice(order.subtotal)}</span></div>
          {order.discount > 0 && <div className="summary-line"><span>{t('discount')}</span><span>−{formatPrice(order.discount)}</span></div>}
          <div className="summary-line"><span>{t('shipping')}</span><span>{formatPrice(order.shipping_fee)}</span></div>
          <div className="summary-line total"><span>{t('total')}</span><span>{formatPrice(order.total)}</span></div>
          <div style={{ marginTop: 14, fontSize: '0.9rem', color: 'var(--ink-60)' }}>
            {t('payment_method')} : {order.payment_method} · {t('order_status')} : {order.status}
          </div>
        </div>
      )}

      <p style={{ color: 'var(--ink-60)', marginBottom: 28 }}>{t('confirm_email_sent')}</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/boutique" className="btn btn-primary">{t('continue_shopping')}</Link>
        <Link to="/suivi" className="btn btn-outline">{t('nav_track')}</Link>
      </div>
    </div>
  );
}
