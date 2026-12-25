import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../api';
import { formatPrice } from '../utils';

const STATUS_STEPS = ['en attente', 'confirmée', 'expédiée', 'livrée'];

export default function TrackOrder() {
  const { t } = useApp();
  const [ref, setRef] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const search = async (e) => {
    e.preventDefault();
    setError(''); setOrder(null);
    try { setOrder(await api.trackOrder(ref.trim())); }
    catch (err) { setError(err.message); }
  };

  const stepIndex = order ? STATUS_STEPS.indexOf(order.status) : -1;

  return (
    <>
      <div className="page-head"><h1>{t('track_title')}</h1></div>
      <div className="container section-sm" style={{ maxWidth: 680 }}>
        <form onSubmit={search} style={{ display: 'flex', gap: 12, marginBottom: 30 }}>
          <input className="input" placeholder={t('track_placeholder')} value={ref} onChange={(e) => setRef(e.target.value)} />
          <button className="btn btn-primary" type="submit">{t('track_btn')}</button>
        </form>

        {error && <div className="alert alert-error">{error}</div>}

        {order && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 10 }}>
              <div><strong style={{ fontFamily: 'var(--serif)', fontSize: '1.3rem' }}>{order.reference}</strong><br />
                <small style={{ color: 'var(--ink-60)' }}>{order.date}</small></div>
              <span className={`status-pill st-${{'en attente':'pending','confirmée':'confirmed','expédiée':'shipped','livrée':'delivered','annulée':'cancelled'}[order.status]}`}>
                {order.status}
              </span>
            </div>

            {/* Timeline */}
            {order.status !== 'annulée' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', margin: '30px 0', position: 'relative' }}>
                {STATUS_STEPS.map((s, i) => (
                  <div key={s} style={{ textAlign: 'center', flex: 1, position: 'relative', zIndex: 2 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%', margin: '0 auto 8px',
                      background: i <= stepIndex ? 'var(--cacao)' : 'var(--creme-deep)',
                      color: i <= stepIndex ? '#fff' : 'var(--ink-45)',
                      display: 'grid', placeItems: 'center', fontSize: '0.8rem', fontWeight: 600,
                    }}>{i + 1}</div>
                    <small style={{ color: i <= stepIndex ? 'var(--cacao)' : 'var(--ink-45)', textTransform: 'capitalize' }}>{s}</small>
                  </div>
                ))}
                <div style={{ position: 'absolute', top: 16, left: '12%', right: '12%', height: 2, background: 'var(--creme-deep)', zIndex: 1 }} />
              </div>
            )}

            <div style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
              {order.items.map((i, k) => (
                <div key={k} className="summary-line"><span>{i.product_name} × {i.quantity}</span><span>{formatPrice(i.line_total)}</span></div>
              ))}
              <div className="summary-line total"><span>{t('total')}</span><span>{formatPrice(order.total)}</span></div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
