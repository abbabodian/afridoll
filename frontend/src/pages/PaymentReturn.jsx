import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../api';
import { IconCheck, IconClose } from '../components/icons';

export default function PaymentReturn() {
  const { t } = useApp();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const ref = params.get('ref');
  const urlStatus = params.get('status'); // success / cancel (démo)
  const [state, setState] = useState('checking'); // checking / paid / failed

  useEffect(() => {
    if (!ref) { setState('failed'); return; }
    // On interroge le backend pour connaître le vrai statut (PayDunya ou démo)
    api.paymentStatus(ref)
      .then((r) => {
        if (r.payment_status === 'payé') {
          setState('paid');
          setTimeout(() => nav(`/confirmation/${ref}`), 1500);
        } else if (urlStatus === 'cancel' || r.payment_status === 'échoué') {
          setState('failed');
        } else {
          // paiement encore en attente : on retente une fois après 2s
          setTimeout(() => {
            api.paymentStatus(ref).then((r2) => {
              if (r2.payment_status === 'payé') { setState('paid'); nav(`/confirmation/${ref}`); }
              else setState('failed');
            }).catch(() => setState('failed'));
          }, 2000);
        }
      })
      .catch(() => setState('failed'));
  }, [ref, urlStatus, nav]);

  return (
    <div className="container section center" style={{ maxWidth: 560 }}>
      {state === 'checking' && (
        <>
          <div className="spinner" />
          <h2 className="h-sec">{t('payment_pending_text')}</h2>
        </>
      )}
      {state === 'paid' && (
        <>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#e6f2ea', color: '#2f6b47', display: 'grid', placeItems: 'center', margin: '0 auto 24px' }}>
            <IconCheck size={40} />
          </div>
          <h1 className="h-sec">{t('payment_success_title')}</h1>
          <p className="lead" style={{ marginTop: 10 }}>{t('redirect_payment')}</p>
        </>
      )}
      {state === 'failed' && (
        <>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#f8e6e3', color: '#a4463a', display: 'grid', placeItems: 'center', margin: '0 auto 24px' }}>
            <IconClose size={40} />
          </div>
          <h1 className="h-sec">{t('payment_cancel_title')}</h1>
          <p className="lead" style={{ margin: '10px 0 28px' }}>{t('payment_cancel_text')}</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/commande" className="btn btn-primary">{t('retry_payment')}</Link>
            <Link to="/boutique" className="btn btn-outline">{t('continue_shopping')}</Link>
          </div>
        </>
      )}
    </div>
  );
}
