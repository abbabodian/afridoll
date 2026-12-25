import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useCart } from '../context/CartContext';
import { api, img } from '../api';
import { formatPrice } from '../utils';
import ProductCard from '../components/ProductCard';
import { Stars, IconCheck } from '../components/icons';

export default function Product() {
  const { slug } = useParams();
  const { t, lang } = useApp();
  const { addItem } = useCart();
  const nav = useNavigate();

  const [p, setP] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [length, setLength] = useState('');
  const [color, setColor] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [rForm, setRForm] = useState({ author: '', rating: 5, comment: '' });
  const [rSent, setRSent] = useState(false);

  useEffect(() => {
    setP(null); setActiveImg(0); setAdded(false);
    api.getProduct(slug).then((d) => {
      setP(d);
      setLength(d.lengths?.[0] || '');
      setColor(d.colors?.[0] || d.color || '');
      setReviews(d.reviews || []);
    }).catch(() => setP(false));
  }, [slug]);

  if (p === null) return <div className="container"><div className="spinner" /></div>;
  if (p === false) return (
    <div className="container center section">
      <h2>Produit introuvable</h2>
      <Link to="/boutique" className="btn btn-primary" style={{ marginTop: 20 }}>{t('back_to_shop')}</Link>
    </div>
  );

  const name = p[`name_${lang}`] || p.name_fr;
  const desc = p[`description_${lang}`] || p.description_fr;
  const soldOut = p.stock <= 0;
  const stockLevel = soldOut ? 'no' : p.stock < 4 ? 'low' : 'ok';

  const add = () => {
    addItem(p, { length, color, quantity: qty });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };
  const buyNow = () => { add(); nav('/commande'); };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      const r = await api.addReview(slug, rForm);
      setReviews([r, ...reviews]);
      setRForm({ author: '', rating: 5, comment: '' });
      setRSent(true);
      setTimeout(() => setRSent(false), 3000);
    } catch (err) { alert(err.message); }
  };

  const specs = [
    [t('texture'), p.texture],
    [t('braid_size'), p.braid_size],
    [t('material'), p.material],
    [t('cap_type'), p.cap_type],
    [t('color'), p.color],
  ].filter(([, v]) => v && v !== '—');

  return (
    <div className="container section-sm">
      <Link to="/boutique" style={{ color: 'var(--ink-60)', fontSize: '0.9rem', display: 'inline-block', marginBottom: 24 }}>
        {t('back_to_shop')}
      </Link>

      <div className="pd-grid">
        {/* Galerie */}
        <div className="pd-gallery">
          <div className="pd-main">
            <img src={img(p.images?.[activeImg])} alt={name} />
          </div>
          {p.images?.length > 1 && (
            <div className="pd-thumbs">
              {p.images.map((im, i) => (
                <div key={i} className={`pd-thumb ${i === activeImg ? 'active' : ''}`} onClick={() => setActiveImg(i)}>
                  <img src={img(im)} alt="" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Infos */}
        <div className="pd-info">
          <div className="pc-cat">{p[`category_name_${lang}`] || p.category_name_fr}</div>
          <h1>{name}</h1>
          <div className="pd-rating-row">
            <Stars value={p.rating} /> <span>{p.rating} · {reviews.length} {t('reviews').toLowerCase()}</span>
          </div>
          <div className="pd-price">
            {formatPrice(p.price)}
            {p.old_price && <span className="old">{formatPrice(p.old_price)}</span>}
          </div>

          <div className="pd-stock">
            <span className={`dot ${stockLevel}`} />
            {soldOut ? t('out_of_stock') : p.stock < 4 ? t('only_left', { n: p.stock }) : t('in_stock')}
          </div>

          <p className="pd-desc">{desc}</p>

          {/* Longueur */}
          {p.lengths?.length > 0 && (
            <div className="pd-opt">
              <span className="pd-opt-label">{t('length')}</span>
              <div className="opt-pills">
                {p.lengths.map((l) => (
                  <button key={l} className={`opt-pill ${length === l ? 'active' : ''}`} onClick={() => setLength(l)}>{l}</button>
                ))}
              </div>
            </div>
          )}

          {/* Couleur */}
          {p.colors?.length > 0 && (
            <div className="pd-opt">
              <span className="pd-opt-label">{t('color')}</span>
              <div className="opt-pills">
                {p.colors.map((c) => (
                  <button key={c} className={`opt-pill ${color === c ? 'active' : ''}`} onClick={() => setColor(c)}>{c}</button>
                ))}
              </div>
            </div>
          )}

          {/* Quantité + actions */}
          <div className="pd-actions">
            <div className="pd-qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(p.stock, qty + 1))}>+</button>
            </div>
            <button className="btn btn-primary btn-lg" onClick={add} disabled={soldOut}>
              {added ? <><IconCheck size={18} /> {t('added_to_cart')}</> : t('add_to_cart')}
            </button>
            <button className="btn btn-gold btn-lg" onClick={buyNow} disabled={soldOut}>{t('buy_now')}</button>
          </div>

          {/* Caractéristiques */}
          <div className="pd-specs">
            <h3>{t('characteristics')}</h3>
            {specs.map(([k, v]) => (
              <div className="spec-row" key={k}><span>{k}</span><span>{v}</span></div>
            ))}
          </div>
        </div>
      </div>

      {/* Avis */}
      <section style={{ marginTop: 70 }}>
        <h2 className="h-sec" style={{ marginBottom: 24 }}>{t('reviews')} ({reviews.length})</h2>
        <div className="reviews-grid" style={{ marginBottom: 36 }}>
          {reviews.map((r) => (
            <div className="review-card" key={r.id}>
              <div className="review-head">
                <strong>{r.author}</strong>
                <Stars value={r.rating} />
              </div>
              <p>{r.comment}</p>
              <div className="review-date">{r.date}</div>
            </div>
          ))}
          {reviews.length === 0 && <p style={{ color: 'var(--ink-60)' }}>—</p>}
        </div>

        <div className="card" style={{ maxWidth: 560 }}>
          <h3 style={{ marginBottom: 18 }}>{t('write_review')}</h3>
          {rSent && <div className="alert alert-success"><IconCheck size={16} /> {t('contact_sent')}</div>}
          <form onSubmit={submitReview}>
            <div className="form-row">
              <label>{t('your_name')}</label>
              <input className="input" required value={rForm.author} onChange={(e) => setRForm({ ...rForm, author: e.target.value })} />
            </div>
            <div className="form-row">
              <label>{t('your_rating')}</label>
              <select className="input" value={rForm.rating} onChange={(e) => setRForm({ ...rForm, rating: +e.target.value })}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} ({n}/5)</option>)}
              </select>
            </div>
            <div className="form-row">
              <label>{t('your_comment')}</label>
              <textarea className="input" required value={rForm.comment} onChange={(e) => setRForm({ ...rForm, comment: e.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit">{t('send')}</button>
          </form>
        </div>
      </section>

      {/* Similaires */}
      {p.similar?.length > 0 && (
        <section style={{ marginTop: 70 }}>
          <h2 className="h-sec" style={{ marginBottom: 24 }}>{t('similar')}</h2>
          <div className="product-grid">
            {p.similar.map((s) => <ProductCard key={s.id} product={s} />)}
          </div>
        </section>
      )}
    </div>
  );
}
