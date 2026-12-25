import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useCart } from '../context/CartContext';
import { IconBag, IconSearch, IconMenu, IconClose } from './icons';
import logo from '../assets/logo.png';

export default function Navbar() {
  const { t, lang, setLang } = useApp();
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const nav = useNavigate();

  const links = [
    { to: '/', label: t('nav_home') },
    { to: '/boutique', label: t('nav_shop') },
    { to: '/boutique?category=tressees', label: t('nav_braided') },
    { to: '/boutique?category=afro', label: t('nav_afro') },
    { to: '/collections', label: t('nav_collections') },
    { to: '/about', label: t('nav_about') },
    { to: '/contact', label: t('nav_contact') },
  ];

  return (
    <>
      <div className="announce">
        ✦ {t('hero_tag')} — {t('nav_shipping')} · WELCOME10 = -10%
      </div>
      <nav className="nav">
        <div className="container nav-inner">
          <Link to="/" className="nav-logo" onClick={() => setMenu(false)}>
            <img src={logo} alt="AfriDoll" />
          </Link>

          <ul className="nav-links">
            {links.map((l) => (
              <li key={l.to + l.label}>
                <NavLink to={l.to} end={l.to === '/'}>{l.label}</NavLink>
              </li>
            ))}
          </ul>

          <div className="nav-actions">
            <div className="lang-toggle">
              <button className={lang === 'fr' ? 'active' : ''} onClick={() => setLang('fr')}>FR</button>
              <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
            </div>
            <button className="icon-btn" onClick={() => nav('/boutique')} aria-label="Recherche">
              <IconSearch />
            </button>
            <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Panier">
              <IconBag />
              {count > 0 && <span className="cart-count">{count}</span>}
            </button>
            <button className="icon-btn burger" onClick={() => setMenu(true)} aria-label="Menu">
              <IconMenu />
            </button>
          </div>
        </div>
      </nav>

      {/* Menu mobile */}
      <div className={`mobile-menu ${menu ? 'open' : ''}`}>
        <div className="mobile-menu-head">
          <img src={logo} alt="AfriDoll" style={{ height: 44 }} />
          <button className="icon-btn" onClick={() => setMenu(false)}><IconClose /></button>
        </div>
        {links.map((l) => (
          <Link key={l.to + l.label} to={l.to} onClick={() => setMenu(false)}>{l.label}</Link>
        ))}
        <Link to="/suivi" onClick={() => setMenu(false)}>{t('nav_track')}</Link>
        <div className="lang-toggle" style={{ marginTop: 24, width: 'fit-content' }}>
          <button className={lang === 'fr' ? 'active' : ''} onClick={() => setLang('fr')}>FR</button>
          <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
        </div>
      </div>
    </>
  );
}
