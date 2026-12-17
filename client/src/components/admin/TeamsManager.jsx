import { useCallback, useEffect, useState } from 'react';
import { Loader2, MapPin, Pencil, Phone, Plus, Trash2, Users, X } from 'lucide-react';

const SPECIALIZATIONS = ['Installation & Fitting', 'AMS Maintenance', 'All-in-One'];
const TEAM_STATUSES = ['Available', 'Busy', 'Off Duty'];

const STATUS_BADGE_STYLES = {
  Available: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Busy: 'border-amber-200 bg-amber-50 text-amber-800',
  'Off Duty': 'border-slate-200 bg-slate-100 text-slate-600',
};

const EMPTY_WORKER = { name: '', role: 'Technician', phone: '' };

const EMPTY_TEAM = {
  name: '',
  leadName: '',
  phone: '',
  serviceArea: '',
  specialization: 'All-in-One',
  status: 'Available',
  workers: [],
};

export default function TeamsManager({ authFetch }) {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_TEAM);
  const [saving, setSaving] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState('');

  const loadTeams = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch('/api/teams');
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Failed to load service teams.');
      setTeams(Array.isArray(payload.data) ? payload.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const handleField = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_TEAM);
  };

  const startEdit = (team) => {
    setEditingId(team._id);
    setError('');
    setStatusMsg('');
    setForm({
      name: team.name || '',
      leadName: team.leadName || '',
      phone: team.phone || '',
      serviceArea: team.serviceArea || '',
      specialization: team.specialization || 'All-in-One',
      status: team.status || 'Available',
      workers: Array.isArray(team.workers)
        ? team.workers.map((w) => ({
            name: w.name || '',
            role: w.role || 'Technician',
            phone: w.phone || '',
          }))
        : [],
    });
  };

  const handleAddWorkerRow = () => {
    setForm((prev) => ({
      ...prev,
      workers: [...prev.workers, { ...EMPTY_WORKER }],
    }));
  };

  const handleWorkerChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      workers: prev.workers.map((worker, idx) =>
        idx === index ? { ...worker, [field]: value } : worker
      ),
    }));
  };

  const handleRemoveWorkerRow = (index) => {
    setForm((prev) => ({
      ...prev,
      workers: prev.workers.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setSaving(true);

    try {
      const url = editingId ? `/api/teams/${editingId}` : '/api/teams';
      const method = editingId ? 'PUT' : 'POST';

      const cleanedWorkers = form.workers
        .map((w) => ({
          name: String(w.name || '').trim(),
          role: String(w.role || 'Technician').trim() || 'Technician',
          phone: String(w.phone || '').trim(),
        }))
        .filter((w) => w.name);

      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, workers: cleanedWorkers }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Could not save team.');

      setStatusMsg(editingId ? 'Service team updated.' : 'Service team added.');
      resetForm();
      await loadTeams();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusChange = async (teamId, nextStatus) => {
    setUpdatingStatusId(teamId);
    setError('');
    setStatusMsg('');

    try {
      const res = await authFetch(`/api/teams/${teamId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Could not update team status.');

      setTeams((prev) => prev.map((t) => (t._id === teamId ? payload.data : t)));
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingStatusId('');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove "${name}"? Existing bookings keep their snapshot name.`)) return;
    setError('');
    setStatusMsg('');
    try {
      const res = await authFetch(`/api/teams/${id}`, { method: 'DELETE' });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Delete failed.');
      setStatusMsg(`Removed "${name}".`);
      if (editingId === id) resetForm();
      await loadTeams();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            Service &amp; Installation Teams
          </h2>
          <p className="text-sm text-slate-600">
            Manage fitting and yearly AMS maintenance teams. Paid bookings auto-assign by city or
            lowest active load.
          </p>
        </div>
        <span className="rounded-full bg-ocean-soft px-3.5 py-1.5 text-xs font-bold text-ocean">
          {teams.length} Teams Configured
        </span>
      </div>

      {!loading && teams.length === 0 && (
        <div className="rounded-2xl border border-[#C9DFEF] bg-ice px-5 py-4 text-sm text-slate-700">
          No service teams configured yet. Add your first team below to enable automatic assignment
          on paid bookings.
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

      {/* Add / Edit Team Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#DCE8F3] bg-white p-6 shadow-xs"
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-navy">
            {editingId ? 'Edit Service Team' : 'Add New Team'}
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
            <label className="mb-1 block text-xs font-semibold text-navy">Team Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleField}
              placeholder="e.g., Team Alpha — Miraj & Sangli"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Lead Technician Name *
            </label>
            <input
              name="leadName"
              value={form.leadName}
              onChange={handleField}
              placeholder="e.g., Suresh Patil"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Contact Phone *</label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleField}
              placeholder="e.g., +91 98220 41105"
              required
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Service Area / Pincodes
            </label>
            <input
              name="serviceArea"
              value={form.serviceArea}
              onChange={handleField}
              placeholder="e.g., Miraj, Sangli, 416410"
              className="h-10 w-full rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Specialization</label>
            <select
              name="specialization"
              value={form.specialization}
              onChange={handleField}
              className="h-10 w-full cursor-pointer rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            >
              {SPECIALIZATIONS.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Availability Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleField}
              className="h-10 w-full cursor-pointer rounded-lg border border-[#C2D7EA] bg-ice px-3 text-sm text-navy focus:border-ocean focus:bg-white focus:outline-none"
            >
              {TEAM_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Team Workers / Technicians */}
        <div className="mt-5 rounded-xl border border-[#E6EFF7] bg-[#FAFCFE] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-sm font-bold text-navy">
                Team Workers / Technicians
              </h4>
              <p className="text-xs text-slate-500">
                Customer emails automatically include the Team Leader and every worker listed here.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddWorkerRow}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#C2D7EA] bg-white px-3 py-1.5 text-xs font-semibold text-ocean hover:border-ocean hover:bg-ice"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Worker
            </button>
          </div>

          {form.workers.length === 0 ? (
            <p className="text-xs text-slate-500">
              No workers added yet. Click &ldquo;+ Add Worker&rdquo; to list technicians on this team.
            </p>
          ) : (
            <div className="space-y-2.5">
              {form.workers.map((worker, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-lg border border-[#DCE8F3] bg-white p-2.5 sm:grid-cols-[1fr_1fr_1fr_auto]"
                >
                  <input
                    value={worker.name}
                    onChange={(e) => handleWorkerChange(idx, 'name', e.target.value)}
                    placeholder="Worker Name (e.g., Rohan Mane)"
                    className="h-9 rounded-lg border border-[#C2D7EA] bg-ice px-3 text-xs text-navy focus:border-ocean focus:bg-white focus:outline-none"
                  />
                  <input
                    value={worker.role}
                    onChange={(e) => handleWorkerChange(idx, 'role', e.target.value)}
                    placeholder="Role (e.g., Senior RO Fitter)"
                    className="h-9 rounded-lg border border-[#C2D7EA] bg-ice px-3 text-xs text-navy focus:border-ocean focus:bg-white focus:outline-none"
                  />
                  <input
                    value={worker.phone}
                    onChange={(e) => handleWorkerChange(idx, 'phone', e.target.value)}
                    placeholder="Worker Phone (e.g., +91 98220 41112)"
                    className="h-9 rounded-lg border border-[#C2D7EA] bg-ice px-3 text-xs text-navy focus:border-ocean focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveWorkerRow(idx)}
                    aria-label={`Remove worker ${idx + 1}`}
                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 px-2.5 text-red-600 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 flex justify-end border-t border-[#E6EFF7] pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-ocean px-5 py-2.5 font-display text-sm font-semibold text-white shadow-sm hover:bg-ocean-hover disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {saving ? 'Saving…' : editingId ? 'Update Team' : 'Add Team'}
          </button>
        </div>
      </form>

      {/* Teams Cards Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {teams.map((team) => {
          const activeCount = team.assignedBookingsCount ?? team.activeAssignments ?? 0;

          return (
            <article
              key={team._id}
              className="flex flex-col rounded-2xl border border-[#DCE8F3] bg-white p-5 shadow-2xs"
            >
              <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-lg font-bold text-navy">{team.name}</h4>
                  <span className="mt-1 inline-block rounded-full bg-ocean-soft px-2.5 py-0.5 text-[11px] font-bold text-ocean">
                    {team.specialization}
                  </span>
                </div>

                <select
                  value={team.status}
                  disabled={updatingStatusId === team._id}
                  onChange={(e) => handleQuickStatusChange(team._id, e.target.value)}
                  aria-label={`Availability for ${team.name}`}
                  className={`h-7 cursor-pointer rounded-full border px-2.5 text-[11px] font-bold focus:outline-none ${
                    STATUS_BADGE_STYLES[team.status] || STATUS_BADGE_STYLES.Available
                  }`}
                >
                  {TEAM_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 shrink-0 text-ocean" />
                  <span>
                    Lead: <strong className="text-navy">{team.leadName}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-ocean" />
                  <span>{team.phone}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ocean" />
                  <span>{team.serviceArea || 'All service zones'}</span>
                </div>
              </div>

              {Array.isArray(team.workers) && team.workers.length > 0 && (
                <div className="mb-3 rounded-xl border border-[#E6EFF7] bg-[#FAFCFE] p-3 text-xs">
                  <div className="mb-1.5 font-bold text-navy">
                    Team Workers ({team.workers.length})
                  </div>
                  <ul className="space-y-1 text-slate-600">
                    {team.workers.map((worker, idx) => (
                      <li key={idx} className="flex items-center justify-between gap-2">
                        <span>
                          <strong className="text-navy">{worker.name}</strong>
                          {worker.role ? ` (${worker.role})` : ''}
                        </span>
                        {worker.phone && (
                          <span className="shrink-0 font-mono text-[11px] text-ocean">
                            {worker.phone}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mb-4 rounded-xl border border-[#E6EFF7] bg-ice px-3 py-2 text-xs">
                Active Customers:{' '}
                <strong className="font-display text-sm text-navy">{activeCount}</strong>
              </div>

              <div className="mt-auto flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(team)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#C2D7EA] bg-white py-2 text-xs font-semibold text-navy hover:border-ocean hover:bg-ice hover:text-ocean"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(team._id, team.name)}
                  className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
