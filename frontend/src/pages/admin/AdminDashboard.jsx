import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, img } from '../../api';
import { formatPrice } from '../../utils';
import ProductForm from './ProductForm';
import { IconBox, IconBag, IconChat, IconLogout, IconSparkle, IconStar, IconUsers } from '../../components/icons';

const STATUS_OPTIONS = ['en attente', 'confirmée', 'expédiée', 'livrée', 'annulée'];
const stClass = { 'en attente': 'st-pending', 'confirmée': 'st-confirmed', 'expédiée': 'st-shipped', 'livrée': 'st-delivered', 'annulée': 'st-cancelled' };

export default function AdminDashboard() {
  const nav = useNavigate();
  const token = localStorage.getItem('afridoll_admin_token');
  const [tab, setTab] = useState('overview')import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, img } from '../../api';
import { formatPrice } from '../../utils';
import ProductForm from './ProductForm';
import { IconBox, IconBag, IconChat, IconLogout, IconSparkle, IconStar, IconUsers, IconMail } from '../../components/icons';

const STATUS_OPTIONS = ['en attente', 'confirmée', 'expédiée', 'livrée', 'annulée'];
const stClass = { 'en attente': 'st-pending', 'confirmée': 'st-confirmed', 'expédiée': 'st-shipped', 'livrée': 'st-delivered', 'annulée': 'st-cancelled' };

export default function AdminDashboard() {
  const nav = useNavigate();
  const token = localStorage.getItem('afridoll_admin_token');
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [messages, setMessages] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [editing, setEditing] = useState(null); // produit en cours d'édition, ou 'new'

  const logout = () => {
    localStorage.removeItem('afridoll_admin_token');
    localStorage.removeItem('afridoll_admin_email');
    nav('/admin');
  };
  const guard = (p) => p.catch((e) => { if (String(e.message).match(/expir|invalide|requise/i)) logout(); });

  const loadAll = () => {
    guard(api.adminStats(token).then(setStats));
    guard(api.adminOrders(token).then(setOrders));
    guard(api.adminProducts(token).then(setProducts));
    guard(api.adminReviews(token).then(setReviews));
    guard(api.adminMessages(token).then(setMessages));
    guard(api.adminSubscribers(token).then(setSubscribers));
    api.getCategories().then(setCategories).catch(() => {});
  };

  useEffect(() => {
    if (!token) { nav('/admin'); return; }
    loadAll();
  }, [token]);

  const updateStatus = async (id, status) => {
    try {
      const updated = await api.adminUpdateOrder(token, id, { status });
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
      api.adminStats(token).then(setStats);
    } catch (e) { alert(e.message); }
  };

  const toggleActive = async (p) => {
    try {
      const u = await api.adminUpdateProduct(token, p.id, { is_active: !p.is_active });
      setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, is_active: u.is_active } : x)));
    } catch (e) { alert(e.message); }
  };

  const deleteProduct = async (p) => {
    if (!confirm(`Désactiver "${p.name_fr}" ? (il sera masqué du site)`)) return;
    try { await api.adminDeleteProduct(token, p.id); loadAll(); } catch (e) { alert(e.message); }
  };

  const deleteReview = async (r) => {
    if (!confirm(`Supprimer l'avis de ${r.author} ?`)) return;
    try { await api.adminDeleteReview(token, r.id); setReviews((prev) => prev.filter((x) => x.id !== r.id)); }
    catch (e) { alert(e.message); }
  };

  const onSaved = () => { setEditing(null); loadAll(); };

  const tabs = [
    { k: 'overview', label: 'Vue d\'ensemble', icon: <IconBox size={18} /> },
    { k: 'orders', label: 'Commandes', icon: <IconBag size={18} /> },
    { k: 'products', label: 'Produits', icon: <IconSparkle size={18} /> },
    { k: 'reviews', label: 'Avis', icon: <IconStar size={18} /> },
    { k: 'messages', label: 'Messages', icon: <IconChat size={18} /> },
    { k: 'newsletter', label: 'Newsletter', icon: <IconMail size={18} /> },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-side">
        <div className="logo">AfriDoll</div>
        <nav className="admin-nav">
          {tabs.map((tb) => (
            <button key={tb.k} className={tab === tb.k ? 'active' : ''} onClick={() => setTab(tb.k)}>
              {tb.icon} {tb.label}
            </button>
          ))}
          <button onClick={() => window.open('/', '_blank')} style={{ marginTop: 20 }}><IconUsers size={18} /> Voir le site</button>
          <button onClick={logout}><IconLogout size={18} /> Déconnexion</button>
        </nav>
      </aside>

      <main className="admin-main">
        {/* ---------- VUE D'ENSEMBLE ---------- */}
        {tab === 'overview' && (
          <>
            <h1>Vue d'ensemble</h1>
            {stats && (
              <>
                <div className="stat-grid">
                  <div className="stat-card"><div className="num">{stats.orders_count}</div><div className="lbl">Commandes</div></div>
                  <div className="stat-card"><div className="num">{stats.pending}</div><div className="lbl">En attente</div></div>
                  <div className="stat-card"><div className="num">{formatPrice(stats.revenue)}</div><div className="lbl">Chiffre d'affaires</div></div>
                  <div className="stat-card"><div className="num">{stats.messages_unread}</div><div className="lbl">Messages non lus</div></div>
                </div>
                <h2 style={{ fontSize: '1.4rem', margin: '10px 0 16px' }}>Stock faible (&lt; 3)</h2>
                <table className="admin-table">
                  <thead><tr><th>Produit</th><th>Couleur</th><th>Stock</th></tr></thead>
                  <tbody>
                    {stats.low_stock.length === 0 && <tr><td colSpan={3} style={{ color: 'var(--ink-60)' }}>Aucun produit en stock faible.</td></tr>}
                    {stats.low_stock.map((p) => (
                      <tr key={p.id}><td>{p.name_fr}</td><td>{p.color}</td><td><span className="status-pill st-cancelled">{p.stock}</span></td></tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </>
        )}

        {/* ---------- COMMANDES ---------- */}
        {tab === 'orders' && (
          <>
            <h1>Commandes ({orders.length})</h1>
            <table className="admin-table">
              <thead><tr><th>Réf.</th><th>Client</th><th>Date</th><th>Total</th><th>Paiement</th><th>Payé ?</th><th>Statut</th></tr></thead>
              <tbody>
                {orders.length === 0 && <tr><td colSpan={7} style={{ color: 'var(--ink-60)' }}>Aucune commande pour le moment.</td></tr>}
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.reference}</strong></td>
                    <td>{o.customer_name}<br /><small style={{ color: 'var(--ink-60)' }}>{o.customer_email}</small></td>
                    <td>{o.date}</td>
                    <td><strong>{formatPrice(o.total)}</strong></td>
                    <td>{o.payment_method}</td>
                    <td><span className={`status-pill ${o.payment_status === 'payé' ? 'st-delivered' : o.payment_status === 'échoué' ? 'st-cancelled' : 'st-pending'}`}>{o.payment_status}</span></td>
                    <td>
                      <select className="select" style={{ padding: '6px 12px', fontSize: '0.82rem' }} value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)}>
                        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* ---------- PRODUITS ---------- */}
        {tab === 'products' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h1 style={{ margin: 0 }}>Produits ({products.length})</h1>
              <button className="btn btn-primary" onClick={() => setEditing('new')}>+ Nouveau produit</button>
            </div>
            <table className="admin-table">
              <thead><tr><th>Photo</th><th>Nom</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Visible</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={{ opacity: p.is_active ? 1 : 0.5 }}>
                    <td><img src={img(p.images?.[0])} alt="" style={{ width: 44, height: 56, objectFit: 'cover', borderRadius: 6 }} /></td>
                    <td><strong>{p.name_fr}</strong></td>
                    <td>{p.category_name_fr}</td>
                    <td>{formatPrice(p.price)}</td>
                    <td><span className={`status-pill ${p.stock < 3 ? 'st-cancelled' : 'st-delivered'}`}>{p.stock}</span></td>
                    <td>
                      <button className="status-pill" style={{ cursor: 'pointer' }} onClick={() => toggleActive(p)}
                        title="Afficher / masquer">{p.is_active ? '✅ Oui' : '— Non'}</button>
                    </td>
                    <td style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-outline" style={{ padding: '6px 14px', fontSize: '0.8rem' }} onClick={() => setEditing(p)}>Modifier</button>
                      <button className="btn" style={{ padding: '6px 14px', fontSize: '0.8rem', color: '#a4463a' }} onClick={() => deleteProduct(p)}>Supprimer</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* ---------- AVIS ---------- */}
        {tab === 'reviews' && (
          <>
            <h1>Avis clients ({reviews.length})</h1>
            <table className="admin-table">
              <thead><tr><th>Produit</th><th>Auteur</th><th>Note</th><th>Commentaire</th><th>Date</th><th></th></tr></thead>
              <tbody>
                {reviews.length === 0 && <tr><td colSpan={6} style={{ color: 'var(--ink-60)' }}>Aucun avis pour le moment.</td></tr>}
                {reviews.map((r) => (
                  <tr key={r.id}>
                    <td>{r.product_name}</td>
                    <td>{r.author}</td>
                    <td style={{ color: 'var(--or)' }}>{'★'.repeat(r.rating)}</td>
                    <td style={{ maxWidth: 320 }}>{r.comment}</td>
                    <td>{r.date}</td>
                    <td><button className="btn" style={{ padding: '6px 14px', fontSize: '0.8rem', color: '#a4463a' }} onClick={() => deleteReview(r)}>Supprimer</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* ---------- MESSAGES ---------- */}
        {tab === 'messages' && (
          <>
            <h1>Messages ({messages.length})</h1>
            <table className="admin-table">
              <thead><tr><th>De</th><th>Objet</th><th>Message</th><th>Date</th></tr></thead>
              <tbody>
                {messages.length === 0 && <tr><td colSpan={4} style={{ color: 'var(--ink-60)' }}>Aucun message.</td></tr>}
                {messages.map((m) => (
                  <tr key={m.id}>
                    <td>{m.name}<br /><small style={{ color: 'var(--ink-60)' }}>{m.email}</small></td>
                    <td>{m.subject || '—'}</td>
                    <td style={{ maxWidth: 360 }}>{m.message}</td>
                    <td>{m.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* ---------- NEWSLETTER ---------- */}
        {tab === 'newsletter' && (
          <>
            <h1>Newsletter ({subscribers.length})</h1>
            <p style={{ color: 'var(--ink-60)', marginBottom: 20 }}>E-mails des personnes inscrites via le pied de page du site.</p>
            <table className="admin-table">
              <thead><tr><th>E-mail</th><th>Date d'inscription</th></tr></thead>
              <tbody>
                {subscribers.length === 0 && <tr><td colSpan={2} style={{ color: 'var(--ink-60)' }}>Aucun inscrit pour le moment.</td></tr>}
                {subscribers.map((s) => (
                  <tr key={s.id}><td>{s.email}</td><td>{s.date}</td></tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </main>

      {editing && (
        <ProductForm
          token={token}
          product={editing === 'new' ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [messages, setMessages] = useState([]);
  const [editing, setEditing] = useState(null); // produit en cours d'édition, ou 'new'

  const logout = () => {
    localStorage.removeItem('afridoll_admin_token');
    localStorage.removeItem('afridoll_admin_email');
    nav('/admin');
  };
  const guard = (p) => p.catch((e) => { if (String(e.message).match(/expir|invalide|requise/i)) logout(); });

  const loadAll = () => {
    guard(api.adminStats(token).then(setStats));
    guard(api.adminOrders(token).then(setOrders));
    guard(api.adminProducts(token).then(setProducts));
    guard(api.adminReviews(token).then(setReviews));
    guard(api.adminMessages(token).then(setMessages));
    api.getCategories().then(setCategories).catch(() => {});
  };

  useEffect(() => {
    if (!token) { nav('/admin'); return; }
    loadAll();
  }, [token]);

  const updateStatus = async (id, status) => {
    try {
      const updated = await api.adminUpdateOrder(token, id, { status });
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
      api.adminStats(token).then(setStats);
    } catch (e) { alert(e.message); }
  };

  const toggleActive = async (p) => {
    try {
      const u = await api.adminUpdateProduct(token, p.id, { is_active: !p.is_active });
      setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, is_active: u.is_active } : x)));
    } catch (e) { alert(e.message); }
  };

  const deleteProduct = async (p) => {
    if (!confirm(`Désactiver "${p.name_fr}" ? (il sera masqué du site)`)) return;
    try { await api.adminDeleteProduct(token, p.id); loadAll(); } catch (e) { alert(e.message); }
  };

  const deleteReview = async (r) => {
    if (!confirm(`Supprimer l'avis de ${r.author} ?`)) return;
    try { await api.adminDeleteReview(token, r.id); setReviews((prev) => prev.filter((x) => x.id !== r.id)); }
    catch (e) { alert(e.message); }
  };

  const onSaved = () => { setEditing(null); loadAll(); };

  const tabs = [
    { k: 'overview', label: 'Vue d\'ensemble', icon: <IconBox size={18} /> },
    { k: 'orders', label: 'Commandes', icon: <IconBag size={18} /> },
    { k: 'products', label: 'Produits', icon: <IconSparkle size={18} /> },
    { k: 'reviews', label: 'Avis', icon: <IconStar size={18} /> },
    { k: 'messages', label: 'Messages', icon: <IconChat size={18} /> },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-side">
        <div className="logo">AfriDoll</div>
        <nav className="admin-nav">
          {tabs.map((tb) => (
            <button key={tb.k} className={tab === tb.k ? 'active' : ''} onClick={() => setTab(tb.k)}>
              {tb.icon} {tb.label}
            </button>
          ))}
          <button onClick={() => window.open('/', '_blank')} style={{ marginTop: 20 }}><IconUsers size={18} /> Voir le site</button>
          <button onClick={logout}><IconLogout size={18} /> Déconnexion</button>
        </nav>
      </aside>

      <main className="admin-main">
        {/* ---------- VUE D'ENSEMBLE ---------- */}
        {tab === 'overview' && (
          <>
            <h1>Vue d'ensemble</h1>
            {stats && (
              <>
                <div className="stat-grid">
                  <div className="stat-card"><div className="num">{stats.orders_count}</div><div className="lbl">Commandes</div></div>
                  <div className="stat-card"><div className="num">{stats.pending}</div><div className="lbl">En attente</div></div>
                  <div className="stat-card"><div className="num">{formatPrice(stats.revenue)}</div><div className="lbl">Chiffre d'affaires</div></div>
                  <div className="stat-card"><div className="num">{stats.messages_unread}</div><div className="lbl">Messages non lus</div></div>
                </div>
                <h2 style={{ fontSize: '1.4rem', margin: '10px 0 16px' }}>Stock faible (&lt; 3)</h2>
                <table className="admin-table">
                  <thead><tr><th>Produit</th><th>Couleur</th><th>Stock</th></tr></thead>
                  <tbody>
                    {stats.low_stock.length === 0 && <tr><td colSpan={3} style={{ color: 'var(--ink-60)' }}>Aucun produit en stock faible.</td></tr>}
                    {stats.low_stock.map((p) => (
                      <tr key={p.id}><td>{p.name_fr}</td><td>{p.color}</td><td><span className="status-pill st-cancelled">{p.stock}</span></td></tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </>
        )}

        {/* ---------- COMMANDES ---------- */}
        {tab === 'orders' && (
          <>
            <h1>Commandes ({orders.length})</h1>
            <table className="admin-table">
              <thead><tr><th>Réf.</th><th>Client</th><th>Date</th><th>Total</th><th>Paiement</th><th>Payé ?</th><th>Statut</th></tr></thead>
              <tbody>
                {orders.length === 0 && <tr><td colSpan={7} style={{ color: 'var(--ink-60)' }}>Aucune commande pour le moment.</td></tr>}
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.reference}</strong></td>
                    <td>{o.customer_name}<br /><small style={{ color: 'var(--ink-60)' }}>{o.customer_email}</small></td>
                    <td>{o.date}</td>
                    <td><strong>{formatPrice(o.total)}</strong></td>
                    <td>{o.payment_method}</td>
                    <td><span className={`status-pill ${o.payment_status === 'payé' ? 'st-delivered' : o.payment_status === 'échoué' ? 'st-cancelled' : 'st-pending'}`}>{o.payment_status}</span></td>
                    <td>
                      <select className="select" style={{ padding: '6px 12px', fontSize: '0.82rem' }} value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)}>
                        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* ---------- PRODUITS ---------- */}
        {tab === 'products' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h1 style={{ margin: 0 }}>Produits ({products.length})</h1>
              <button className="btn btn-primary" onClick={() => setEditing('new')}>+ Nouveau produit</button>
            </div>
            <table className="admin-table">
              <thead><tr><th>Photo</th><th>Nom</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Visible</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={{ opacity: p.is_active ? 1 : 0.5 }}>
                    <td><img src={img(p.images?.[0])} alt="" style={{ width: 44, height: 56, objectFit: 'cover', borderRadius: 6 }} /></td>
                    <td><strong>{p.name_fr}</strong></td>
                    <td>{p.category_name_fr}</td>
                    <td>{formatPrice(p.price)}</td>
                    <td><span className={`status-pill ${p.stock < 3 ? 'st-cancelled' : 'st-delivered'}`}>{p.stock}</span></td>
                    <td>
                      <button className="status-pill" style={{ cursor: 'pointer' }} onClick={() => toggleActive(p)}
                        title="Afficher / masquer">{p.is_active ? '✅ Oui' : '— Non'}</button>
                    </td>
                    <td style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-outline" style={{ padding: '6px 14px', fontSize: '0.8rem' }} onClick={() => setEditing(p)}>Modifier</button>
                      <button className="btn" style={{ padding: '6px 14px', fontSize: '0.8rem', color: '#a4463a' }} onClick={() => deleteProduct(p)}>Supprimer</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* ---------- AVIS ---------- */}
        {tab === 'reviews' && (
          <>
            <h1>Avis clients ({reviews.length})</h1>
            <table className="admin-table">
              <thead><tr><th>Produit</th><th>Auteur</th><th>Note</th><th>Commentaire</th><th>Date</th><th></th></tr></thead>
              <tbody>
                {reviews.length === 0 && <tr><td colSpan={6} style={{ color: 'var(--ink-60)' }}>Aucun avis pour le moment.</td></tr>}
                {reviews.map((r) => (
                  <tr key={r.id}>
                    <td>{r.product_name}</td>
                    <td>{r.author}</td>
                    <td style={{ color: 'var(--or)' }}>{'★'.repeat(r.rating)}</td>
                    <td style={{ maxWidth: 320 }}>{r.comment}</td>
                    <td>{r.date}</td>
                    <td><button className="btn" style={{ padding: '6px 14px', fontSize: '0.8rem', color: '#a4463a' }} onClick={() => deleteReview(r)}>Supprimer</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* ---------- MESSAGES ---------- */}
        {tab === 'messages' && (
          <>
            <h1>Messages ({messages.length})</h1>
            <table className="admin-table">
              <thead><tr><th>De</th><th>Objet</th><th>Message</th><th>Date</th></tr></thead>
              <tbody>
                {messages.length === 0 && <tr><td colSpan={4} style={{ color: 'var(--ink-60)' }}>Aucun message.</td></tr>}
                {messages.map((m) => (
                  <tr key={m.id}>
                    <td>{m.name}<br /><small style={{ color: 'var(--ink-60)' }}>{m.email}</small></td>
                    <td>{m.subject || '—'}</td>
                    <td style={{ maxWidth: 360 }}>{m.message}</td>
                    <td>{m.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </main>

      {editing && (
        <ProductForm
          token={token}
          product={editing === 'new' ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}
