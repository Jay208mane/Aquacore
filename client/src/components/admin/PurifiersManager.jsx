import { useCallback, useEffect, useState } from 'react';
import { ImagePlus, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { formatINR } from '../../utils/formatCurrency';

const EMPTY_FORM = {
  name: '',
  category: 'Compact',
  description: '',
  filtrationStages: '',
  tankCapacity: '',
  tdsRange: '200 – 2,000 ppm',
  recoveryRate: '55% Water Recovery',
  membraneType: '75 GPD TFC RO',
  powerRating: '45W',
  dimensions: '320 × 230 × 460 mm',
  warranty: '1-Yr Comprehensive',
  price: '',
  features: '',
  isBestSeller: false,
};

export default function PurifiersManager({ authFetch }) {
  const [purifiers, setPurifiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const loadPurifiers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch('/api/purifiers');
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Failed to load purifiers.');
      setPurifiers(Array.isArray(payload.data) ? payload.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadPurifiers();
  }, [loadPurifiers]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleField = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : '');
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl('');
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setStatusMsg('');
    setError('');
    setForm({
      name: item.name || '',
      category: item.category || 'Compact',
      description: item.description || '',
      filtrationStages: item.filtrationStages || '',
      tankCapacity: item.tankCapacity || '',
      tdsRange: item.tdsRange || '200 – 2,000 ppm',
      recoveryRate: item.recoveryRate || '55% Water Recovery',
      membraneType: item.membraneType || '75 GPD TFC RO',
      powerRating: item.powerRating || '45W',
      dimensions: item.dimensions || '320 × 230 × 460 mm',
      warranty: item.warranty || '1-Yr Comprehensive',
      price: String(item.price ?? ''),
      features: Array.isArray(item.features) ? item.features.join(', ') : '',
      isBestSeller: Boolean(item.isBestSeller),
    });
    setImageFile(null);
    setPreviewUrl(item.imageUrl || '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setSaving(true);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        fd.append(key, String(val));
      });
      if (imageFile) {
        fd.append('image', imageFile);
      }

      const url = editingId ? `/api/purifiers/${editingId}` : '/api/purifiers';
      const method = editingId ? 'PUT' : 'POST';

      const res = await authFetch(url, { method, body: fd });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Could not save purifier.');

      setStatusMsg(editingId ? 'Purifier updated in MongoDB.' : 'Purifier added to MongoDB.');
      resetForm();
      await loadPurifiers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from the database?`)) return;
    setError('');
    setStatusMsg('');
    try {
      const res = await authFetch(`/api/purifiers/${id}`, { method: 'DELETE' });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Delete failed.');
      setStatusMsg(`Deleted "${name}".`);
      if (editingId === id) resetForm();
      await loadPurifiers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">Purifiers Manager</h2>
          <p className="text-sm text-slate-600">
            Add or edit purifier models and upload real product photos stored in <code className="font-semibold">server/uploads/</code>.
          </p>
        </div>
        <span className="rounded-full bg-ocean-soft px-3.5 py-1.5 text-xs font-bold text-ocean">
          {purifiers.length} Stored in DB
        </span>
      </div>

      {!loading && purifiers.length === 0 && (
        <div className="rounded-2xl border border-[#C9DFEF] bg-ice px-5 py-4 text-sm text-slate-700">
          MongoDB currently has <strong>0 purifiers</strong>. The public homepage temporarily displays
          default fallback showcase items until you add your first purifier below.
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}
      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {statusMsg}
        </div>
      )}

      {/* Add / Edit Purifier Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#DCE8F3] bg-white p-6 shadow-xs"
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-navy">
            {editingId ? 'Edit Purifier' : 'Add New Purifier'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DCE8F3] px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-ice"
            >
              <X className="h-3.5 w-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Model Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleField}
              placeholder="e.g., Pro IoT"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Category *</label>
            <input
              name="category"
              value={form.category}
              onChange={handleField}
              placeholder="Compact / Pro IoT / Elite"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Price (₹) *</label>
            <input
              name="price"
              type="number"
              min="0"
              value={form.price}
              onChange={handleField}
              placeholder="19999"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Filtration Stages *</label>
            <input
              name="filtrationStages"
              value={form.filtrationStages}
              onChange={handleField}
              placeholder="7-Stage RO + UV + Mineralizer"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Tank Capacity *</label>
            <input
              name="tankCapacity"
              value={form.tankCapacity}
              onChange={handleField}
              placeholder="10L SS-304 Stainless"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">TDS Range</label>
            <input
              name="tdsRange"
              value={form.tdsRange}
              onChange={handleField}
              placeholder="200 – 2,000 ppm"
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Recovery Rate</label>
            <input
              name="recoveryRate"
              value={form.recoveryRate}
              onChange={handleField}
              placeholder="60% High-Recovery"
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Membrane</label>
            <input
              name="membraneType"
              value={form.membraneType}
              onChange={handleField}
              placeholder="Filmtec™ 75 GPD RO"
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Power &amp; Warranty</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                name="powerRating"
                value={form.powerRating}
                onChange={handleField}
                placeholder="48W"
                className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-2.5 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
              />
              <input
                name="warranty"
                value={form.warranty}
                onChange={handleField}
                placeholder="2-Yr Unit"
                className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-2.5 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-navy">
              Features (comma-separated)
            </label>
            <input
              name="features"
              value={form.features}
              onChange={handleField}
              placeholder="Live TDS Readout, SS-304 Tank, Auto AMS Alerts"
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Dimensions</label>
            <input
              name="dimensions"
              value={form.dimensions}
              onChange={handleField}
              placeholder="335 × 245 × 485 mm"
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-navy">Description</label>
            <textarea
              name="description"
              rows={2}
              value={form.description}
              onChange={handleField}
              placeholder="Practical household description..."
              className="w-full rounded-lg border border-[#C2D7EA] bg-ice p-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          {/* Product Image Upload + Live Preview */}
          <div className="flex flex-col justify-between gap-2">
            <label className="block text-xs font-semibold text-navy">
              Product Image (Upload via Multer)
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-ocean/45 bg-ice px-3 py-2 text-xs font-semibold text-ocean hover:bg-ocean-soft/50">
              <ImagePlus className="h-4 w-4 shrink-0" />
              <span className="truncate">{imageFile ? imageFile.name : 'Choose image file…'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            {previewUrl && (
              <div className="flex items-center gap-3 rounded-lg border border-[#DCE8F3] bg-ice p-2">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-14 w-14 rounded bg-white object-contain p-1"
                />
                <span className="truncate text-xs text-slate-500">
                  {imageFile ? 'New upload preview' : previewUrl}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6EFF7] pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-navy">
            <input
              type="checkbox"
              name="isBestSeller"
              checked={form.isBestSeller}
              onChange={handleField}
              className="h-4 w-4 accent-ocean"
            />
            Highlight as Best Seller ("Most Chosen")
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-ocean px-5 py-2.5 font-display text-sm font-semibold text-white shadow-sm hover:bg-ocean-hover disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {saving ? 'Saving…' : editingId ? 'Update Purifier' : 'Add Purifier'}
          </button>
        </div>
      </form>

      {/* Existing Purifiers List */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {purifiers.map((item) => (
          <article
            key={item._id}
            className="flex flex-col overflow-hidden rounded-2xl border border-[#DCE8F3] bg-white shadow-2xs"
          >
            <div className="flex h-40 items-center justify-center border-b border-[#E6EFF7] bg-ice p-3">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-xs text-slate-400">No image uploaded</span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-4">
              <div className="mb-1 flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-lg font-bold text-navy">{item.name}</h4>
                  <span className="text-xs font-medium text-slate-500">{item.category}</span>
                </div>
                <span className="font-display text-lg font-extrabold text-ocean">
                  {formatINR(item.price)}
                </span>
              </div>
              <p className="mb-4 text-xs text-slate-600">
                {item.filtrationStages} · {item.tankCapacity}
              </p>

              <div className="mt-auto flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#C2D7EA] bg-white py-2 text-xs font-semibold text-navy hover:border-ocean hover:bg-ice hover:text-ocean"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id, item.name)}
                  className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
