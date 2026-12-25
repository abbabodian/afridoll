import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api, img } from '../api';
import { useReveal } from '../utils';
import ProductCard from '../components/ProductCard';
import { IconArrow, IconShield, IconTruck, IconChat, IconSparkle, Stars } from '../components/icons';
import hero from '../assets/hero.jpg';

export default function Home() {
  const { t, lang, tf } = useApp();
  const [cats, setCats] = useState([]);
  const [news, setNews] = useState([]);
  const [best, setBest] = useState([]);

  useEffect(() => {
    api.getCategories().then(setCats).catch(() => {});
    api.getProducts({ is_new: 'true' }).then((d) => setNews(d.slice(0, 4))).catch(() => {});
    api.getProducts({ bestseller: 'true' }).then((d) => setBest(d.slice(0, 4))).catch(() => {});
  }, []);
  useReveal();

  const features = [
    { icon: <IconSparkle />, title: t('feat_quality'), desc: t('feat_quality_d') },
    { icon: <IconTruck />, title: t('feat_delivery'), desc: t('feat_delivery_d') },
    { icon: <IconChat />, title: t('feat_support'), desc: t('feat_support_d') },
    { icon: <IconShield />, title: t('feat_secure'), desc: t('feat_secure_d') },
  ];

  const testimonials = [
    { q: lang === 'fr' ? "La qualité est incroyable, on dirait de vrais cheveux. Je suis conquise !" : "The quality is incredible, it looks like real hair. I'm in love!", a: 'Awa D.', c: 'Dakar' },
    { q: lang === 'fr' ? "Livraison rapide et une perruque encore plus belle en vrai. Merci AfriDoll !" : "Fast delivery and a wig even more beautiful in person. Thank you AfriDoll!", a: 'Mariama B.', c: 'Thiès' },
    { q: lang === 'fr' ? "Les boucles sont magnifiques, j'ai reçu plein de compliments." : "The curls are gorgeous, I got so many compliments.", a: 'Aïssatou N.', c: 'Abidjan' },
  ];

  return (
    <div>
      {/* ---------- HERO ---------- */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <span className="hero-blob" />
            <span className="eyebrow">{t('hero_tag')}</span>
            <h1 className="display hero-title">{t('hero_title')}</h1>
            <p className="lead hero-sub">{t('hero_sub')}</p>
            <div className="hero-cta">
              <Link to="/boutique" className="btn btn-primary btn-lg">{t('shop_now')} <IconArrow size={18} /></Link>
              <Link to="/boutique?category=tressees" className="btn btn-outline btn-lg">{t('nav_braided')}</Link>
            </div>
          </div>
          <div className="hero-media">
            <img src={hero} alt="AfriDoll" />
            <div className="hero-float">
              <div><Stars value={5} /><small>+200 clientes satisfaites</small></div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- STRIP ---------- */}
      <div className="strip">
        <div className="strip-track">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k} style={{ display: 'flex', gap: 60 }}>
              <span>Knotless Braids</span><span>Box Braids</span><span>Boho Curls</span>
              <span>Cornrows</span><span>Goddess Braids</span><span>Afro Naturel</span>
            </span>
          ))}
        </div>
      </div>

      {/* ---------- FEATURES ---------- */}
      <section className="section-sm container">
        <div className="features">
          {features.map((f, i) => (
            <div className="feature reveal" key={i} style={{ transitionDelay: `${i * 0.08}s` }}>
              <div className="feature-icon">{f.icon}</div>
              <h4>{f.title}</h4>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- CATEGORIES ---------- */}
      <section className="section container">
        <div className="sec-head reveal">
          <div>
            <span className="eyebrow">{t('home_categories')}</span>
            <h2 className="h-sec">Deux univers, une même exigence.</h2>
          </div>
          <Link to="/boutique" className="btn btn-outline">{t('see_all')} <IconArrow size={16} /></Link>
        </div>
        <div className="cat-grid">
          {cats.map((c) => (
            <Link to={`/boutique?category=${c.slug}`} className="cat-card reveal" key={c.id}>
              <img src={img(c.image)} alt={tf(c, 'name')} />
              <div className="cat-card-body">
                <h3>{tf(c, 'name')}</h3>
                <p>{tf(c, 'description')}</p>
                <span className="btn">{t('discover')} <IconArrow size={16} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- NEW ARRIVALS ---------- */}
      {news.length > 0 && (
        <section className="section container" style={{ paddingTop: 0 }}>
          <div className="sec-head reveal">
            <div><span className="eyebrow">{t('new')}</span><h2 className="h-sec">{t('home_new')}</h2></div>
            <Link to="/boutique?is_new=true" className="btn btn-outline">{t('see_all')} <IconArrow size={16} /></Link>
          </div>
          <div className="product-grid">
            {news.map((p) => <div className="reveal" key={p.id}><ProductCard product={p} /></div>)}
          </div>
        </section>
      )}

      {/* ---------- CAMPAIGN BAND ---------- */}
      <section className="container" style={{ paddingBottom: 20 }}>
        <div className="campaign reveal">
          <img src={img('/images/campaign-trio.jpg')} alt="Campagne AfriDoll" />
          <div className="campaign-body">
            <span className="eyebrow">{t('new')} · Collection</span>
            <h2>{lang === 'fr' ? 'Une couleur pour chaque personnalité.' : 'A colour for every personality.'}</h2>
            <p>{lang === 'fr'
              ? 'Du noir intense au blond miel, trouvez la teinte qui vous ressemble parmi nos knotless braids.'
              : 'From deep black to honey blonde, find the shade that fits you among our knotless braids.'}</p>
            <Link to="/boutique?category=tressees" className="btn btn-gold btn-lg">{t('shop_now')} <IconArrow size={18} /></Link>
          </div>
        </div>
      </section>

      {/* ---------- PROMISE ---------- */}
      <section className="promise">
        <span className="promise-blob" style={{ top: -150, left: '10%' }} />
        <span className="promise-blob" style={{ bottom: -150, right: '10%' }} />
        <div className="container reveal">
          <span className="eyebrow">{t('home_promise_title')}</span>
          <h2>Afro braids. Natural beauty. Your style.</h2>
          <Link to="/about" className="btn btn-gold btn-lg">{t('nav_about')} <IconArrow size={18} /></Link>
        </div>
      </section>

      {/* ---------- BESTSELLERS ---------- */}
      {best.length > 0 && (
        <section className="section container">
          <div className="sec-head reveal">
            <div><span className="eyebrow">{t('bestseller')}</span><h2 className="h-sec">{t('home_best')}</h2></div>
            <Link to="/boutique?bestseller=true" className="btn btn-outline">{t('see_all')} <IconArrow size={16} /></Link>
          </div>
          <div className="product-grid">
            {best.map((p) => <div className="reveal" key={p.id}><ProductCard product={p} /></div>)}
          </div>
        </section>
      )}

      {/* ---------- TESTIMONIALS ---------- */}
      <section className="section" style={{ background: 'var(--creme-deep)' }}>
        <div className="container">
          <div className="sec-head center reveal" style={{ justifyContent: 'center', textAlign: 'center', flexDirection: 'column', alignItems: 'center' }}>
            <span className="eyebrow">{t('home_reviews')}</span>
            <h2 className="h-sec">Elles ont choisi AfriDoll</h2>
          </div>
          <div className="testi-grid">
            {testimonials.map((tst, i) => (
              <div className="testi reveal" key={i} style={{ transitionDelay: `${i * 0.1}s` }}>
                <Stars value={5} />
                <p>“{tst.q}”</p>
                <div className="author">
                  <div className="avatar">{tst.a[0]}</div>
                  <div><strong>{tst.a}</strong><br /><small>{tst.c}</small></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
