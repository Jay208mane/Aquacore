import { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { formatINR } from '../../utils/formatCurrency';

const EMPTY_PLAN = {
  name: '',
  pricePerYear: '',
  tagline: '',
  annualVisits: '',
  filterReplacements: '',
  partsCoverage: '',
  responseTime: '',
  features: '',
  isPopular: false,
};

export default function AMSPlansManager({ authFetch }) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PLAN);
  const [saving, setSaving] = useState(false);

  const loadPlans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch('/api/ams-plans');
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Failed to load AMS plans.');
      setPlans(Array.isArray(payload.data) ? payload.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const handleField = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_PLAN);
  };

  const startEdit = (plan) => {
    setEditingId(plan._id);
    setError('');
    setStatusMsg('');
    setForm({
      name: plan.name || '',
      pricePerYear: String(plan.pricePerYear ?? ''),
      tagline: plan.tagline || '',
      annualVisits: plan.annualVisits || '',
      filterReplacements: plan.filterReplacements || '',
      partsCoverage: plan.partsCoverage || '',
      responseTime: plan.responseTime || '',
      features: Array.isArray(plan.features) ? plan.features.join(', ') : '',
      isPopular: Boolean(plan.isPopular),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setSaving(true);

    try {
      const url = editingId ? `/api/ams-plans/${editingId}` : '/api/ams-plans';
      const method = editingId ? 'PUT' : 'POST';

      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          pricePerYear: Number(form.pricePerYear),
        }),
      });

      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Could not save AMS plan.');

      setStatusMsg(editingId ? 'AMS plan updated.' : 'AMS plan added.');
      resetForm();
      await loadPlans();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete AMS plan "${name}"?`)) return;
    setError('');
    setStatusMsg('');
    try {
      const res = await authFetch(`/api/ams-plans/${id}`, { method: 'DELETE' });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Delete failed.');
      setStatusMsg(`Deleted "${name}".`);
      if (editingId === id) resetForm();
      await loadPlans();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">AMS / AMC Plans Manager</h2>
          <p className="text-sm text-slate-600">
            Configure annual maintenance plans, visit limits, filter replacements, and SLA terms.
          </p>
        </div>
        <span className="rounded-full bg-ocean-soft px-3.5 py-1.5 text-xs font-bold text-ocean">
          {plans.length} Stored in DB
        </span>
      </div>

      {!loading && plans.length === 0 && (
        <div className="rounded-2xl border border-[#C9DFEF] bg-ice px-5 py-4 text-sm text-slate-700">
          MongoDB currently has <strong>0 AMS plans</strong>. The public site temporarily shows
          default fallback tiers until you add plans below.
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

      {/* Add / Edit Plan Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#DCE8F3] bg-white p-6 shadow-xs"
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-navy">
            {editingId ? 'Edit AMS Plan' : 'Add New AMS Plan'}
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Plan Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleField}
              placeholder="e.g., Pro Shield"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Price Per Year (₹) *</label>
            <input
              name="pricePerYear"
              type="number"
              min="0"
              value={form.pricePerYear}
              onChange={handleField}
              placeholder="4499"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Annual Visits *</label>
            <input
              name="annualVisits"
              value={form.annualVisits}
              onChange={handleField}
              placeholder="3 Scheduled + 2 Breakdown Visits"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Filter / Membrane Replacements *
            </label>
            <input
              name="filterReplacements"
              value={form.filterReplacements}
              onChange={handleField}
              placeholder="All Filters + 1 RO Membrane / yr"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Parts Coverage *</label>
            <input
              name="partsCoverage"
              value={form.partsCoverage}
              onChange={handleField}
              placeholder="Booster Pump, SMPS & Valves Included"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Response Time SLA *</label>
            <input
              name="responseTime"
              value={form.responseTime}
              onChange={handleField}
              placeholder="Same-Day Leaks · 24h Scheduled SLA"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-navy">Plan Tagline</label>
            <input
              name="tagline"
              value={form.tagline}
              onChange={handleField}
              placeholder="Full cartridge, RO membrane, and pump protection..."
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-navy">
              Extra Inclusions (comma-separated)
            </label>
            <input
              name="features"
              value={form.features}
              onChange={handleField}
              placeholder="Zero callout fees, Sealed OEM cartridges, Priority technician slot"
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6EFF7] pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-navy">
            <input
              type="checkbox"
              name="isPopular"
              checked={form.isPopular}
              onChange={handleField}
              className="h-4 w-4 accent-ocean"
            />
            Highlight as "Most Popular"
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-ocean px-5 py-2.5 font-display text-sm font-semibold text-white shadow-sm hover:bg-ocean-hover disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {saving ? 'Saving…' : editingId ? 'Update Plan' : 'Add AMS Plan'}
          </button>
        </div>
      </form>

      {/* Plans List */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <article
            key={plan._id}
            className={`flex flex-col rounded-2xl border bg-white p-5 shadow-2xs ${
              plan.isPopular ? 'border-ocean' : 'border-[#DCE8F3]'
            }`}
          >
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <h4 className="font-display text-lg font-bold text-navy">{plan.name}</h4>
                {plan.isPopular && (
                  <span className="mt-1 inline-block rounded-full bg-ocean-soft px-2.5 py-0.5 text-[11px] font-bold text-ocean">
                    Most Popular
                  </span>
                )}
              </div>
              <span className="font-display text-xl font-extrabold text-navy">
                {formatINR(plan.pricePerYear)}
                <span className="text-xs font-normal text-slate-500">/yr</span>
              </span>
            </div>

            <ul className="mb-5 space-y-1.5 text-xs text-slate-600">
              <li>• {plan.annualVisits}</li>
              <li>• {plan.filterReplacements}</li>
              <li>• {plan.partsCoverage}</li>
              <li>• {plan.responseTime}</li>
            </ul>

            <div className="mt-auto flex gap-2">
              <button
                type="button"
                onClick={() => startEdit(plan)}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#C2D7EA] bg-white py-2 text-xs font-semibold text-navy hover:border-ocean hover:bg-ice hover:text-ocean"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(plan._id, plan.name)}
                className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
