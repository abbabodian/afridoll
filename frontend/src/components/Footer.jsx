import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { IconInsta, IconWhatsapp, IconMail, IconArrow } from './icons';
import logo from '../assets/logo.png';

export default function Footer() {
  const { t, config } = useApp();
  const phone = config?.phone || '+221 78 214 26 10';
  const email = config?.email || 'Afridollhair@gmail.com';
  const wa = config?.whatsapp || '221782142610';
  const ig = config?.instagram || 'afridoll';

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <img src={logo} alt="AfriDoll" />
            <p>{t('footer_tagline')} — {t('hero_sub')}</p>
          </div>

          <div>
            <h5>{t('footer_nav')}</h5>
            <div className="footer-links">
              <Link to="/boutique">{t('nav_shop')}</Link>
              <Link to="/boutique?category=tressees">{t('nav_braided')}</Link>
              <Link to="/boutique?category=afro">{t('nav_afro')}</Link>
              <Link to="/collections">{t('nav_collections')}</Link>
              <Link to="/about">{t('nav_about')}</Link>
            </div>
          </div>

          <div>
            <h5>{t('footer_help')}</h5>
            <div className="footer-links">
              <Link to="/livraison">{t('nav_shipping')}</Link>
              <Link to="/faq">{t('nav_faq')}</Link>
              <Link to="/suivi">{t('nav_track')}</Link>
              <Link to="/contact">{t('nav_contact')}</Link>
            </div>
          </div>

          <div className="footer-news">
            <h5>{t('newsletter')}</h5>
            <form onSubmit={(e) => { e.preventDefault(); e.target.reset(); alert('Merci ! / Thank you!'); }}>
              <input type="email" placeholder={t('newsletter_ph')} required />
              <button className="btn btn-gold btn-block" type="submit">
                {t('subscribe')} <IconArrow size={16} />
              </button>
            </form>
            <div className="footer-social">
              <a href={`https://instagram.com/${ig}`} target="_blank" rel="noreferrer" aria-label="Instagram"><IconInsta size={18} /></a>
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><IconWhatsapp size={18} /></a>
              <a href={`mailto:${email}`} aria-label="E-mail"><IconMail size={18} /></a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} AfriDoll. {t('rights')}</span>
          <span style={{ display: 'flex', gap: 18 }}>
            <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>
            <a href={`mailto:${email}`}>{email}</a>
          </span>
          <span style={{ display: 'flex', gap: 18 }}>
            <Link to="/confidentialite">{t('legal_privacy')}</Link>
            <Link to="/conditions">{t('legal_terms')}</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
