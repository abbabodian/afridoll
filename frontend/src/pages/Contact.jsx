import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../api';
import { IconPhone, IconMail, IconWhatsapp, IconInsta, IconCheck } from '../components/icons';

export default function Contact() {
  const { t, config } = useApp();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const phone = config?.phone || '+221 78 214 26 10';
  const email = config?.email || 'Afridollhair@gmail.com';
  const wa = config?.whatsapp || '221782142610';
  const ig = config?.instagram || 'afridoll';
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.contact(form);
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) { setError(err.message); }
    setLoading(false);
  };

  const methods = [
    { icon: <IconPhone />, label: t('call_us'), value: phone, href: `tel:${phone.replace(/\s/g, '')}` },
    { icon: <IconWhatsapp />, label: t('whatsapp_us'), value: phone, href: `https://wa.me/${wa}` },
    { icon: <IconMail />, label: t('write_us'), value: email, href: `mailto:${email}` },
    { icon: <IconInsta />, label: t('follow_us'), value: `@${ig}`, href: `https://instagram.com/${ig}` },
  ];

  return (
    <>
      <div className="page-head">
        <h1>{t('contact_title')}</h1>
        <p>{t('contact_sub')}</p>
      </div>

      <div className="container section-sm">
        <div className="contact-grid">
          <div>
            {methods.map((m, i) => (
              <a className="contact-method" key={i} href={m.href} target={m.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                <div className="ci">{m.icon}</div>
                <div><h4>{m.label}</h4><p>{m.value}</p></div>
              </a>
            ))}
            <p style={{ color: 'var(--ink-60)', marginTop: 24, fontSize: '0.9rem' }}>
              AfriDoll · Dakar, Sénégal 🇸🇳
            </p>
          </div>

          <div className="card">
            {sent && <div className="alert alert-success"><IconCheck size={16} /> {t('contact_sent')}</div>}
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={submit}>
              <div className="form-grid">
                <div className="form-row"><label>{t('full_name')} *</label><input className="input" required value={form.name} onChange={set('name')} /></div>
                <div className="form-row"><label>{t('email')} *</label><input className="input" type="email" required value={form.email} onChange={set('email')} /></div>
              </div>
              <div className="form-row"><label>{t('subject')}</label><input className="input" value={form.subject} onChange={set('subject')} /></div>
              <div className="form-row"><label>{t('message')} *</label><textarea className="input" required value={form.message} onChange={set('message')} /></div>
              <button className="btn btn-primary btn-lg" disabled={loading}>{loading ? t('processing') : t('send')}</button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
