import { useApp } from '../context/AppContext';

export default function Legal({ type }) {
  const { t, lang, config } = useApp();
  const fr = lang === 'fr';
  const email = config?.email || 'Afridollhair@gmail.com';

  const content = {
    privacy: {
      title: fr ? 'Politique de confidentialité' : 'Privacy policy',
      blocks: fr ? [
        ['Données collectées', "Nous collectons uniquement les informations nécessaires au traitement de vos commandes : nom, e-mail, téléphone et adresse de livraison."],
        ['Utilisation', "Vos données servent à préparer et livrer vos commandes, vous informer de leur statut et répondre à vos demandes. Elles ne sont jamais revendues."],
        ['Conservation', "Vos informations sont conservées le temps nécessaire au suivi de votre commande et à nos obligations légales."],
        ['Vos droits', `Vous pouvez demander l'accès, la correction ou la suppression de vos données en nous écrivant à ${email}.`],
      ] : [
        ['Data collected', "We only collect the information needed to process your orders: name, email, phone and delivery address."],
        ['Use', "Your data is used to prepare and deliver your orders, keep you informed of their status and answer your requests. It is never resold."],
        ['Retention', "Your information is kept for as long as necessary to track your order and meet our legal obligations."],
        ['Your rights', `You can request access, correction or deletion of your data by writing to ${email}.`],
      ],
    },
    terms: {
      title: fr ? 'Conditions générales de vente' : 'Terms of sale',
      blocks: fr ? [
        ['Produits', "Les perruques présentées sont décrites avec le plus grand soin. Les photos sont non contractuelles et peuvent légèrement varier du produit réel."],
        ['Prix', "Les prix sont affichés en FCFA, toutes taxes comprises le cas échéant. Les frais de livraison s'ajoutent selon la zone choisie."],
        ['Commande', "Toute commande validée vaut acceptation des présentes conditions. Une confirmation vous est envoyée par e-mail."],
        ['Paiement', "Le paiement s'effectue selon les moyens proposés à la commande. Les moyens par carte sont activés après vérification auprès de notre prestataire."],
        ['Livraison & retours', "Les délais et frais sont indiqués avant paiement. Pour des raisons d'hygiène, les perruques portées ne sont ni reprises ni échangées, sauf défaut à la réception signalé sous 48h."],
      ] : [
        ['Products', "The wigs shown are described with the utmost care. Photos are non-contractual and may slightly differ from the actual product."],
        ['Prices', "Prices are shown in FCFA, including taxes where applicable. Shipping fees are added according to the chosen zone."],
        ['Orders', "Any validated order implies acceptance of these terms. A confirmation is sent to you by email."],
        ['Payment', "Payment is made using the methods offered at checkout. Card methods are enabled after verification with our provider."],
        ['Delivery & returns', "Timelines and fees are shown before payment. For hygiene reasons, worn wigs cannot be returned or exchanged, except for a defect reported within 48h of receipt."],
      ],
    },
  }[type];

  return (
    <>
      <div className="page-head"><h1>{content.title}</h1></div>
      <div className="container section-sm" style={{ maxWidth: 760 }}>
        {content.blocks.map(([h, p], i) => (
          <div key={i} style={{ marginBottom: 28 }}>
            <h3 style={{ marginBottom: 10 }}>{h}</h3>
            <p style={{ color: 'var(--ink-60)' }}>{p}</p>
          </div>
        ))}
        <p style={{ color: 'var(--ink-45)', fontSize: '0.85rem', marginTop: 40 }}>
          {fr ? 'Dernière mise à jour' : 'Last updated'} : {new Date().toLocaleDateString(fr ? 'fr-FR' : 'en-GB')}
        </p>
      </div>
    </>
  );
}
