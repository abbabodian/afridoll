import { useState } from 'react';
import { useApp } from '../context/AppContext';

const FAQS = {
  fr: [
    { q: 'Vos perruques sont-elles faites main ?', a: "Oui, nos perruques tressées sont confectionnées à la main par des tresseuses expérimentées, pour un rendu net et durable." },
    { q: 'Quelle taille de bonnet choisir ?', a: "La plupart de nos modèles sont réglables grâce à des bandes élastiques et des clips. Mesurez votre tour de tête ; en cas de doute, écrivez-nous sur WhatsApp." },
    { q: 'Comment entretenir ma perruque ?', a: "Lavez délicatement à l'eau tiède avec un shampoing doux, laissez sécher à l'air libre sur un support, et rangez-la sur une tête à perruque pour préserver les tresses." },
    { q: 'Puis-je choisir la longueur et la couleur ?', a: "Oui, chaque fiche produit indique les longueurs et couleurs réellement disponibles. Sélectionnez vos options avant d'ajouter au panier." },
    { q: 'Quels sont les moyens de paiement ?', a: "Paiement à la livraison (zone Dakar), Wave / Orange Money, virement bancaire. Le paiement par carte sera activé après vérification auprès de notre prestataire." },
    { q: 'Livrez-vous à l\'international ?', a: "Oui, nous expédions au Sénégal, en Afrique de l'Ouest et à l'international. Les frais et délais s'affichent avant le paiement." },
  ],
  en: [
    { q: 'Are your wigs handmade?', a: "Yes, our braided wigs are handmade by experienced braiders for a clean, lasting result." },
    { q: 'Which cap size should I choose?', a: "Most of our models are adjustable with elastic bands and clips. Measure your head circumference; if in doubt, message us on WhatsApp." },
    { q: 'How do I care for my wig?', a: "Wash gently with lukewarm water and a mild shampoo, air-dry on a stand, and store it on a wig head to preserve the braids." },
    { q: 'Can I choose length and colour?', a: "Yes, each product page shows the lengths and colours actually available. Select your options before adding to cart." },
    { q: 'What payment methods are available?', a: "Cash on delivery (Dakar area), Wave / Orange Money, bank transfer. Card payment will be enabled after verification with our provider." },
    { q: 'Do you ship internationally?', a: "Yes, we ship across Senegal, West Africa and internationally. Fees and timelines are shown before payment." },
  ],
};

export default function FAQ() {
  const { t, lang } = useApp();
  const [open, setOpen] = useState(0);
  const faqs = FAQS[lang] || FAQS.fr;

  return (
    <>
      <div className="page-head"><h1>{t('nav_faq')}</h1></div>
      <div className="container section-sm" style={{ maxWidth: 760 }}>
        {faqs.map((f, i) => (
          <div className={`faq-item ${open === i ? 'open' : ''}`} key={i}>
            <div className="faq-q" onClick={() => setOpen(open === i ? -1 : i)}>
              {f.q}<span className="plus">+</span>
            </div>
            <div className="faq-a"><p>{f.a}</p></div>
          </div>
        ))}
      </div>
    </>
  );
}
