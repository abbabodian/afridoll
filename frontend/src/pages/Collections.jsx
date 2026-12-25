import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api, img } from '../api';
import { useReveal } from '../utils';
import ProductCard from '../components/ProductCard';
import { IconArrow } from '../components/icons';

const COLLECTIONS = [
  { key: 'Signature', fr: 'Signature', en: 'Signature', desc_fr: 'Nos classiques intemporels, pensés pour durer.', desc_en: 'Our timeless classics, made to last.' },
  { key: 'Bohème', fr: 'Bohème', en: 'Bohemian', desc_fr: 'Boucles, textures et douceur pour un look romantique.', desc_en: 'Curls, textures and softness for a romantic look.' },
  { key: 'Couleurs', fr: 'Couleurs', en: 'Colours', desc_fr: 'Des teintes audacieuses pour celles qui osent.', desc_en: 'Bold shades for those who dare.' },
  { key: 'Naturel', fr: 'Naturel', en: 'Natural', desc_fr: 'L\'afro authentique, tout en naturel.', desc_en: 'Authentic afro, all natural.' },
];

export default function Collections() {
  const { t, lang } = useApp();
  const [all, setAll] = useState([]);
  useEffect(() => { api.getProducts().then(setAll).catch(() => {}); }, []);
  useReveal();

  return (
    <>
      <div className="page-head">
        <h1>{t('nav_collections')}</h1>
        <p>Des sélections éditoriales pensées autour d'une humeur, d'une texture, d'une couleur.</p>
      </div>

      <div className="container section-sm">
        {COLLECTIONS.map((col, idx) => {
          const prods = all.filter((p) => p.collection === col.key);
          if (prods.length === 0) return null;
          return (
            <section key={col.key} style={{ marginBottom: 56 }} className="reveal">
              <div className="sec-head">
                <div>
                  <span className="eyebrow">Collection {String(idx + 1).padStart(2, '0')}</span>
                  <h2 className="h-sec">{lang === 'fr' ? col.fr : col.en}</h2>
                  <p>{lang === 'fr' ? col.desc_fr : col.desc_en}</p>
                </div>
              </div>
              <div className="product-grid cols-3">
                {prods.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            </section>
          );
        })}

        <div className="center" style={{ marginTop: 40 }}>
          <Link to="/boutique" className="btn btn-primary btn-lg">{t('see_all')} <IconArrow size={18} /></Link>
        </div>
      </div>
    </>
  );
}
