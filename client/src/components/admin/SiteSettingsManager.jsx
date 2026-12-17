import { useCallback, useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { FALLBACK_SITE_SETTINGS } from '../../data/mockData';

export default function SiteSettingsManager({ authFetch }) {
  const [form, setForm] = useState(FALLBACK_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch('/api/settings');
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Failed to load settings.');
      if (payload.data) {
        setForm((prev) => ({ ...prev, ...payload.data }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSavedMsg('');
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedMsg('');

    try {
      const res = await authFetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Could not update settings.');
      setSavedMsg('Site settings saved. Public landing page updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-navy">Site Settings</h2>
        <p className="text-sm text-slate-600">
          Customize your hero headline, support helpline number, and contact metadata shown on the
          public website.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {savedMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#DCE8F3] bg-white p-6 shadow-2xs"
      >
        {loading ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading settings…</div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Hero Eyebrow</label>
              <input
                name="heroEyebrow"
                value={form.heroEyebrow}
                onChange={handleChange}
                className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Hero Headline</label>
              <input
                name="heroHeadline"
                value={form.heroHeadline}
                onChange={handleChange}
                className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-navy">Hero Subheadline</label>
              <textarea
                name="heroSubheadline"
                rows={3}
                value={form.heroSubheadline}
                onChange={handleChange}
                className="w-full rounded-lg border border-[#C2D7EA] bg-ice p-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Helpline Number</label>
              <input
                name="helplineNumber"
                value={form.helplineNumber}
                onChange={handleChange}
                className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Support Hours</label>
              <input
                name="supportHours"
                value={form.supportHours}
                onChange={handleChange}
                className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Contact Email</label>
              <input
                name="contactEmail"
                type="email"
                value={form.contactEmail}
                onChange={handleChange}
                className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Service Coverage Note</label>
              <input
                name="serviceCoverage"
                value={form.serviceCoverage}
                onChange={handleChange}
                className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end border-t border-[#E6EFF7] pt-4">
          <button
            type="submit"
            disabled={saving || loading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-ocean px-5 py-2.5 font-display text-sm font-semibold text-white shadow-sm hover:bg-ocean-hover disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving…' : 'Save Site Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
