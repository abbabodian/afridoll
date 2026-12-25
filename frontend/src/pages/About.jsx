import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useReveal } from '../utils';
import { img } from '../api';
import { IconArrow } from '../components/icons';

export default function About() {
  const { t, lang } = useApp();
  useReveal();
  const fr = lang === 'fr';

  const values = [
    { fr: 'Qualité', en: 'Quality', dfr: 'Des fibres premium et des finitions soignées, pour un rendu naturel et durable.', den: 'Premium fibres and careful finishes for a natural, lasting result.' },
    { fr: 'Fierté afro', en: 'Afro pride', dfr: 'Célébrer la beauté, le volume et la texture des cheveux afro.', den: 'Celebrating the beauty, volume and texture of afro hair.' },
    { fr: 'Proximité', en: 'Closeness', dfr: 'Un service chaleureux, à l\'écoute de chaque cliente, au Sénégal et ailleurs.', den: 'Warm service, attentive to every client, in Senegal and beyond.' },
  ];

  return (
    <>
      <div className="page-head">
        <span className="eyebrow" style={{ color: 'var(--or-soft)' }}>Afro beauty. Your way.</span>
        <h1 style={{ marginTop: 12 }}>{t('nav_about')}</h1>
      </div>

      <section className="container section">
        <div className="about-split">
          <img src={img('/images/goddess-wavy.jpg')} alt="AfriDoll" />
          <div>
            <span className="eyebrow">{fr ? 'Notre inspiration' : 'Our inspiration'}</span>
            <h2 className="h-sec" style={{ margin: '12px 0 20px' }}>
              {fr ? 'La beauté afro, affirmée et élégante.' : 'Afro beauty, bold and elegant.'}
            </h2>
            <p className="lead" style={{ marginBottom: 16 }}>
              {fr
                ? "AfriDoll est née d'une conviction simple : les textures, les volumes et l'élégance des cheveux afro méritent une marque qui les célèbre pleinement. Nos perruques tressées africaines sont au cœur de notre offre — knotless braids, box braids, twists, cornrows — aux côtés de styles afro et textures naturelles."
                : "AfriDoll was born from a simple belief: the textures, volumes and elegance of afro hair deserve a brand that fully celebrates them. Our African braided wigs are at the heart of our offer — knotless braids, box braids, twists, cornrows — alongside afro styles and natural textures."}
            </p>
            <p style={{ color: 'var(--ink-60)' }}>
              {fr
                ? "Chaque modèle est choisi pour sa qualité, son confort et son allure. Notre ambition : offrir une expérience premium accessible, du choix en ligne jusqu'à la livraison."
                : "Each model is chosen for its quality, comfort and style. Our ambition: to offer an accessible premium experience, from online selection to delivery."}
            </p>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--creme-deep)' }}>
        <div className="container">
          <div className="sec-head reveal" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <span className="eyebrow">{fr ? 'Nos valeurs' : 'Our values'}</span>
            <h2 className="h-sec">{fr ? 'Ce qui nous guide' : 'What guides us'}</h2>
          </div>
          <div className="values-grid">
            {values.map((v, i) => (
              <div className="card reveal" key={i} style={{ transitionDelay: `${i * 0.1}s` }}>
                <div className="value-num">0{i + 1}</div>
                <h3 style={{ marginBottom: 10 }}>{fr ? v.fr : v.en}</h3>
                <p style={{ color: 'var(--ink-60)' }}>{fr ? v.dfr : v.den}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="promise">
        <span className="promise-blob" style={{ top: -150, left: '20%' }} />
        <div className="container reveal">
          <h2>{fr ? 'Le volume, la texture et l\'élégance afro à votre manière.' : 'Afro volume, texture and elegance, your way.'}</h2>
          <Link to="/boutique" className="btn btn-gold btn-lg">{t('shop_now')} <IconArrow size={18} /></Link>
        </div>
      </section>
    </>
  );
}
