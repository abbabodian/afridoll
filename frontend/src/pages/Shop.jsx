import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../api';
import { useReveal } from '../utils';
import ProductCard from '../components/ProductCard';
import { IconSearch, IconFilter, IconClose } from '../components/icons';

const TEXTURES = ['Lisse', 'Bouclée', 'Ondulée'];
const COLORS = ['Noir', 'Brun', 'Caramel', 'Cuivre', 'Bordeaux'];

export default function Shop() {
  const { t, tf } = useApp();
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState(null);
  const [cats, setCats] = useState([]);
  const [search, setSearch] = useState('');
  const [mobileFilters, setMobileFilters] = useState(false);

  const category = params.get('category') || '';
  const texture = params.get('texture') || '';
  const color = params.get('color') || '';
  const inStock = params.get('in_stock') === 'true';
  const sort = params.get('sort') || 'recent';

  useEffect(() => { api.getCategories().then(setCats).catch(() => {}); }, []);

  useEffect(() => {
    setProducts(null);
    const q = {
      category, texture, color, sort,
      in_stock: inStock ? 'true' : '',
      search,
      is_new: params.get('is_new') || '',
      bestseller: params.get('bestseller') || '',
    };
    const id = setTimeout(() => api.getProducts(q).then(setProducts).catch(() => setProducts([])), 200);
    return () => clearTimeout(id);
  }, [category, texture, color, inStock, sort, search, params]);

  useReveal();

  const setParam = (key, value) => {
    const p = new URLSearchParams(params);
    if (value) p.set(key, value); else p.delete(key);
    setParams(p);
  };
  const toggleParam = (key, value) => setParam(key, params.get(key) === value ? '' : value);
  const reset = () => { setParams({}); setSearch(''); };

  const FiltersPanel = (
    <aside className={`filters-panel ${mobileFilters ? 'mobile-open' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h4 style={{ fontSize: '1.3rem' }}>{t('filters')}</h4>
        <button className="icon-btn mobile-filter-btn" onClick={() => setMobileFilters(false)}><IconClose /></button>
      </div>

      <div className="filter-group">
        <h5>{t('filter_category')}</h5>
        <label className="filter-opt">
          <input type="radio" name="cat" checked={!category} onChange={() => setParam('category', '')} />
          {t('all')}
        </label>
        {cats.map((c) => (
          <label className="filter-opt" key={c.id}>
            <input type="radio" name="cat" checked={category === c.slug} onChange={() => setParam('category', c.slug)} />
            {tf(c, 'name')}
          </label>
        ))}
      </div>

      <div className="filter-group">
        <h5>{t('filter_texture')}</h5>
        {TEXTURES.map((tx) => (
          <label className="filter-opt" key={tx}>
            <input type="checkbox" checked={texture === tx} onChange={() => toggleParam('texture', tx)} />
            {tx}
          </label>
        ))}
      </div>

      <div className="filter-group">
        <h5>{t('filter_color')}</h5>
        {COLORS.map((c) => (
          <label className="filter-opt" key={c}>
            <input type="checkbox" checked={color === c} onChange={() => toggleParam('color', c)} />
            {c}
          </label>
        ))}
      </div>

      <div className="filter-group">
        <h5>{t('filter_availability')}</h5>
        <label className="filter-opt">
          <input type="checkbox" checked={inStock} onChange={() => setParam('in_stock', inStock ? '' : 'true')} />
          {t('in_stock')}
        </label>
      </div>

      <button className="btn btn-outline btn-block" onClick={reset}>{t('reset_filters')}</button>
    </aside>
  );

  return (
    <>
      <div className="page-head">
        <h1>{t('shop_title')}</h1>
        <p>{t('shop_sub')}</p>
      </div>

      <div className="container section-sm">
        <div className="shop-layout">
          {FiltersPanel}

          <div>
            <div className="shop-top">
              <div className="shop-search">
                <IconSearch size={18} />
                <input
                  placeholder={t('search_placeholder')}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <button className="btn btn-outline mobile-filter-btn" onClick={() => setMobileFilters(true)}>
                  <IconFilter size={16} /> {t('filters')}
                </button>
                <select className="select" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
                  <option value="recent">{t('sort_recent')}</option>
                  <option value="price_asc">{t('sort_price_asc')}</option>
                  <option value="price_desc">{t('sort_price_desc')}</option>
                  <option value="rating">{t('sort_rating')}</option>
                </select>
              </div>
            </div>

            {products === null ? (
              <div className="product-grid">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i}><div className="skeleton" style={{ aspectRatio: '3/4' }} /></div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="center" style={{ padding: '80px 0', color: 'var(--ink-60)' }}>
                <p style={{ marginBottom: 20 }}>{t('no_results')}</p>
                <button className="btn btn-primary" onClick={reset}>{t('reset_filters')}</button>
              </div>
            ) : (
              <>
                <p style={{ color: 'var(--ink-60)', marginBottom: 20, fontSize: '0.9rem' }}>
                  {t('results', { n: products.length })}
                </p>
                <div className="product-grid cols-3">
                  {products.map((p) => <div className="reveal" key={p.id}><ProductCard product={p} /></div>)}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
