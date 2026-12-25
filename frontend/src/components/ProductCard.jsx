import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useCart } from '../context/CartContext';
import { img } from '../api';
import { formatPrice } from '../utils';
import { IconHeart } from './icons';

export default function ProductCard({ product }) {
  const { t, lang } = useApp();
  const { addItem } = useCart();
  const name = product[`name_${lang}`] || product.name_fr;
  const catName = product[`category_name_${lang}`] || product.category_name_fr;
  const soldOut = product.stock <= 0;

  const quickAdd = (e) => {
    e.preventDefault();
    if (soldOut) return;
    addItem(product, {
      length: product.lengths?.[0] || '',
      color: product.colors?.[0] || product.color || '',
      quantity: 1,
    });
  };

  return (
    <Link to={`/produit/${product.slug}`} className="product-card">
      <div className="pc-media">
        <img src={img(product.images?.[0])} alt={name} loading="lazy" />
        <div className="pc-badges">
          {product.is_new && <span className="badge badge-new">{t('new')}</span>}
          {product.is_bestseller && <span className="badge badge-best">{t('bestseller')}</span>}
          {product.old_price && <span className="badge badge-promo">{t('promo')}</span>}
        </div>
        <span className="pc-fav"><IconHeart size={18} /></span>
        {soldOut
          ? <div className="pc-soldout"><span>{t('out_of_stock')}</span></div>
          : <div className="pc-add" onClick={quickAdd}>{t('add_to_cart')}</div>}
      </div>
      <div className="pc-body">
        <div className="pc-cat">{catName}</div>
        <div className="pc-name">{name}</div>
        <div className="pc-foot">
          <div className="pc-price">
            {formatPrice(product.price)}
            {product.old_price && <span className="old">{formatPrice(product.old_price)}</span>}
          </div>
          <div className="pc-rating"><span className="star">★</span> {product.rating}</div>
        </div>
      </div>
    </Link>
  );
}
