import { useState, useEffect } from 'react';
import { api, img } from '../../api';
import { IconClose, IconCheck } from '../../components/icons';

const EMPTY = {
  slug: '', name_fr: '', name_en: '', description_fr: '', description_en: '',
  price: '', old_price: '', category_id: '', texture: '', braid_size: '',
  material: '', cap_type: '', color: '', stock: 0, collection: '',
  is_new: false, is_bestseller: false, is_active: true,
  images: [], lengths: [], colors: [],
};

// slug auto à partir du nom
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export default function ProductForm({ token, product, categories, onClose, onSaved }) {
  const isEdit = !!product;
  const [form, setForm] = useState(EMPTY);
  const [lengthsStr, setLengthsStr] = useState('');
  const [colorsStr, setColorsStr] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setForm({ ...EMPTY, ...product, old_price: product.old_price || '', category_id: product.category_id || '' });
      setLengthsStr((product.lengths || []).join(', '));
      setColorsStr((product.colors || []).join(', '));
    }
  }, [product]);

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => {
      const next = { ...f, [k]: v };
      if (k === 'name_fr' && !isEdit && !f.slug) next.slug = slugify(v);
      return next;
    });
  };

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setError('');
    try {
      const r = await api.adminUpload(token, file);
      setForm((f) => ({ ...f, images: [...f.images, r.path] }));
    } catch (err) { setError(err.message); }
    setUploading(false);
  };
  const removeImg = (i) => setForm((f) => ({ ...f, images: f.images.filter((_, k) => k !== i) }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name_fr || !form.price || !form.category_id) {
      setError('Nom, prix et catégorie sont obligatoires.');
      return;
    }
    setSaving(true);
    const payload = {
      ...form,
      name_en: form.name_en || form.name_fr,
      slug: form.slug || slugify(form.name_fr),
      price: parseInt(form.price) || 0,
      old_price: form.old_price ? parseInt(form.old_price) : null,
      category_id: parseInt(form.category_id),
      stock: parseInt(form.stock) || 0,
      lengths: lengthsStr.split(',').map((s) => s.trim()).filter(Boolean),
      colors: colorsStr.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (isEdit) await api.adminUpdateProduct(token, product.id, payload);
      else await api.adminCreateProduct(token, payload);
      onSaved();
    } catch (err) { setError(err.message); setSaving(false); }
  };

  return (
    <div className="drawer-overlay open" onClick={onClose} style={{ display: 'grid', placeItems: 'center', padding: 20 }}>
      <div className="card" onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 680, width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: '1.5rem' }}>{isEdit ? 'Modifier le produit' : 'Nouveau produit'}</h2>
          <button className="icon-btn" onClick={onClose}><IconClose /></button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="form-row"><label>Nom (FR) *</label><input className="input" value={form.name_fr} onChange={set('name_fr')} /></div>
            <div className="form-row"><label>Nom (EN)</label><input className="input" value={form.name_en} onChange={set('name_en')} /></div>
          </div>
          <div className="form-grid">
            <div className="form-row"><label>Slug (URL)</label><input className="input" value={form.slug} onChange={set('slug')} placeholder="auto" /></div>
            <div className="form-row">
              <label>Catégorie *</label>
              <select className="input" value={form.category_id} onChange={set('category_id')}>
                <option value="">— Choisir —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name_fr}</option>)}
              </select>
            </div>
          </div>
          <div className="form-grid">
            <div className="form-row"><label>Prix (FCFA) *</label><input className="input" type="number" value={form.price} onChange={set('price')} /></div>
            <div className="form-row"><label>Ancien prix (barré)</label><input className="input" type="number" value={form.old_price} onChange={set('old_price')} /></div>
          </div>
          <div className="form-grid">
            <div className="form-row"><label>Stock</label><input className="input" type="number" value={form.stock} onChange={set('stock')} /></div>
            <div className="form-row"><label>Collection</label><input className="input" value={form.collection} onChange={set('collection')} placeholder="Signature, Bohème…" /></div>
          </div>

          <div className="form-row"><label>Description (FR)</label><textarea className="input" style={{ minHeight: 70 }} value={form.description_fr} onChange={set('description_fr')} /></div>
          <div className="form-row"><label>Description (EN)</label><textarea className="input" style={{ minHeight: 70 }} value={form.description_en} onChange={set('description_en')} /></div>

          <div className="form-grid">
            <div className="form-row"><label>Texture</label><input className="input" value={form.texture} onChange={set('texture')} placeholder="Lisse, Bouclée…" /></div>
            <div className="form-row"><label>Couleur principale</label><input className="input" value={form.color} onChange={set('color')} /></div>
          </div>
          <div className="form-grid">
            <div className="form-row"><label>Taille des tresses</label><input className="input" value={form.braid_size} onChange={set('braid_size')} /></div>
            <div className="form-row"><label>Type de bonnet</label><input className="input" value={form.cap_type} onChange={set('cap_type')} placeholder="Lace frontal…" /></div>
          </div>
          <div className="form-row"><label>Matière</label><input className="input" value={form.material} onChange={set('material')} /></div>

          <div className="form-grid">
            <div className="form-row"><label>Longueurs (séparées par des virgules)</label><input className="input" value={lengthsStr} onChange={(e) => setLengthsStr(e.target.value)} placeholder='18", 22", 26"' /></div>
            <div className="form-row"><label>Couleurs (séparées par des virgules)</label><input className="input" value={colorsStr} onChange={(e) => setColorsStr(e.target.value)} placeholder="Noir 1B, Caramel 30" /></div>
          </div>

          {/* Images */}
          <div className="form-row">
            <label>Images</label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
              {form.images.map((im, i) => (
                <div key={i} style={{ position: 'relative', width: 70, height: 88 }}>
                  <img src={img(im)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
                  <button type="button" onClick={() => removeImg(i)}
                    style={{ position: 'absolute', top: -8, right: -8, background: '#c0564a', color: '#fff', borderRadius: '50%', width: 22, height: 22, fontSize: 12 }}>×</button>
                </div>
              ))}
            </div>
            <input type="file" accept="image/*" onChange={upload} disabled={uploading} />
            {uploading && <span style={{ fontSize: '0.8rem', color: 'var(--ink-60)', marginLeft: 8 }}>Upload…</span>}
          </div>

          <div style={{ display: 'flex', gap: 20, margin: '14px 0' }}>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={form.is_new} onChange={set('is_new')} /> Nouveau</label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={form.is_bestseller} onChange={set('is_bestseller')} /> Best-seller</label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={form.is_active} onChange={set('is_active')} /> Actif (visible)</label>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary btn-lg" disabled={saving}>{saving ? 'Enregistrement…' : <><IconCheck size={18} /> Enregistrer</>}</button>
            <button type="button" className="btn btn-outline" onClick={onClose}>Annuler</button>
          </div>
        </form>
      </div>
    </div>
  );
}
