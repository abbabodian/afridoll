import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api';
import logo from '../../assets/logo.png';

export default function AdminLogin() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('afridoll_admin_token')) nav('/admin/dashboard');
  }, [nav]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const r = await api.adminLogin(form);
      localStorage.setItem('afridoll_admin_token', r.token);
      localStorage.setItem('afridoll_admin_email', r.email);
      nav('/admin/dashboard');
    } catch (err) { setError(err.message); setLoading(false); }
  };

  return (
    <div className="admin-login" style={{ background: 'var(--creme)' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <img src={logo} alt="AfriDoll" style={{ height: 60, margin: '0 auto 12px' }} />
          <h2 style={{ fontSize: '1.5rem' }}>Espace administrateur</h2>
          <p style={{ color: 'var(--ink-60)', fontSize: '0.9rem' }}>Connectez-vous pour gérer la boutique</p>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={submit}>
          <div className="form-row">
            <label>E-mail</label>
            <input className="input" type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-row">
            <label>Mot de passe</label>
            <input className="input" type="password" required value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
        <p style={{ textAlign: 'center', color: 'var(--ink-45)', fontSize: '0.8rem', marginTop: 16 }}>
          Par défaut : Afridollhair@gmail.com / admin123
        </p>
      </div>
    </div>
  );
}
