import { useApp } from '../context/AppContext';
import { formatPrice } from '../utils';

export default function Shipping() {
  const { t, lang, config } = useApp();
  const fr = lang === 'fr';
  const zones = config?.shipping_zones || {};

  return (
    <>
      <div className="page-head">
        <h1>{t('nav_shipping')}</h1>
        <p>{fr ? 'Des délais clairs et des frais affichés avant le paiement.' : 'Clear timelines and fees shown before payment.'}</p>
      </div>

      <div className="container section-sm" style={{ maxWidth: 820 }}>
        <h2 className="h-sec" style={{ marginBottom: 20 }}>{fr ? 'Zones & délais' : 'Zones & timelines'}</h2>
        <table className="zones-table">
          <thead>
            <tr>
              <th>{fr ? 'Zone' : 'Zone'}</th>
              <th>{fr ? 'Délai estimé' : 'Estimated time'}</th>
              <th>{fr ? 'Frais' : 'Fee'}</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(zones).map(([k, z]) => (
              <tr key={k}>
                <td><strong>{z[`label_${lang}`] || z.label_fr}</strong></td>
                <td>{z.days}</td>
                <td>{formatPrice(z.fee)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: 40, display: 'grid', gap: 24 }}>
          <div>
            <h3 style={{ marginBottom: 10 }}>{fr ? 'Préparation & suivi' : 'Preparation & tracking'}</h3>
            <p style={{ color: 'var(--ink-60)' }}>
              {fr
                ? "Chaque commande est préparée avec soin sous 1 à 3 jours ouvrés. Une fois expédiée, vous recevez un e-mail de confirmation, et un lien de suivi lorsqu'il est disponible."
                : "Each order is carefully prepared within 1 to 3 business days. Once shipped, you receive a confirmation email, and a tracking link when available."}
            </p>
          </div>
          <div>
            <h3 style={{ marginBottom: 10 }}>{fr ? 'Retours & échanges' : 'Returns & exchanges'}</h3>
            <p style={{ color: 'var(--ink-60)' }}>
              {fr
                ? "Pour des raisons d'hygiène, les perruques ne sont ni reprises ni échangées une fois portées. En cas de produit défectueux à la réception, contactez-nous sous 48h avec photos : nous trouverons une solution."
                : "For hygiene reasons, wigs cannot be returned or exchanged once worn. If the product is defective on arrival, contact us within 48h with photos: we will find a solution."}
            </p>
          </div>
          <div>
            <h3 style={{ marginBottom: 10 }}>{fr ? 'Taxes & droits de douane' : 'Taxes & customs duties'}</h3>
            <p style={{ color: 'var(--ink-60)' }}>
              {fr
                ? "Pour les commandes internationales, d'éventuels droits de douane et taxes à l'importation peuvent être payables à l'arrivée, selon la réglementation du pays de destination."
                : "For international orders, customs duties and import taxes may be payable on arrival, depending on the destination country's regulations."}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
