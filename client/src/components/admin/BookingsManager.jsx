import { useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { formatINR } from '../../utils/formatCurrency';
import { resolvePurifierImage } from '../../utils/purifierImage';

const STATUS_FILTERS = ['All', 'Pending', 'Scheduled', 'Completed', 'Cancelled'];
const PAYMENT_FILTERS = ['All Payments', 'Paid Only', 'Unpaid'];
const ROW_STATUS_OPTIONS = [
  'Pending',
  'Scheduled',
  'Confirmed',
  'Assigned',
  'Completed',
  'Cancelled',
];

const STATUS_BADGE_STYLES = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Scheduled: 'bg-sky-50 text-ocean border-sky-200',
  Confirmed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Assigned: 'bg-purple-50 text-purple-700 border-purple-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

const PAYMENT_BADGE_STYLES = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Failed: 'bg-red-50 text-red-700 border-red-200',
  Unpaid: 'bg-amber-50 text-amber-800 border-amber-200',
};

function truncateId(id) {
  if (!id) return '—';
  if (id.length <= 14) return id;
  return `${id.slice(0, 12)}…`;
}

export default function BookingsManager({ authFetch }) {
  const [bookings, setBookings] = useState([]);
  const [purifiers, setPurifiers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All Payments');
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [assigningId, setAssigningId] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [bookingsRes, purifiersRes, teamsRes] = await Promise.all([
        authFetch('/api/bookings'),
        authFetch('/api/purifiers'),
        authFetch('/api/teams'),
      ]);

      const bookingsPayload = await bookingsRes.json();
      if (!bookingsRes.ok) throw new Error(bookingsPayload.error || 'Failed to load bookings.');
      setBookings(Array.isArray(bookingsPayload.data) ? bookingsPayload.data : []);

      if (purifiersRes.ok) {
        const purifiersPayload = await purifiersRes.json();
        setPurifiers(Array.isArray(purifiersPayload.data) ? purifiersPayload.data : []);
      }

      if (teamsRes.ok) {
        const teamsPayload = await teamsRes.json();
        setTeams(Array.isArray(teamsPayload.data) ? teamsPayload.data : []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (!selectedBooking) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedBooking(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedBooking]);

  const handleStatusChange = async (bookingId, nextStatus) => {
    setUpdatingId(bookingId);
    setError('');
    setStatusMsg('');
    try {
      const res = await authFetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Failed to update status.');

      setBookings((prev) =>
        prev.map((item) => (item._id === bookingId ? payload.data : item))
      );
      if (selectedBooking?._id === bookingId) {
        setSelectedBooking(payload.data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId('');
    }
  };

  const handleTeamReassign = async (bookingId, teamId) => {
    setAssigningId(bookingId);
    setError('');
    setStatusMsg('');

    try {
      const res = await authFetch(`/api/bookings/${bookingId}/assign-team`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId: teamId || null }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Failed to assign team.');

      setBookings((prev) =>
        prev.map((item) => (item._id === bookingId ? payload.data : item))
      );
      if (selectedBooking?._id === bookingId) {
        setSelectedBooking(payload.data);
      }
      setStatusMsg(payload.message || 'Team assignment updated.');
      window.setTimeout(() => setStatusMsg(''), 4500);
    } catch (err) {
      setError(err.message);
    } finally {
      setAssigningId('');
    }
  };

  const handleDeleteBooking = async (booking) => {
    if (!booking?._id) return;
    const confirmed = window.confirm(
      `Delete booking ${booking.ticketId}? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(booking._id);
    setError('');
    setStatusMsg('');

    try {
      const res = await authFetch(`/api/bookings/${booking._id}`, {
        method: 'DELETE',
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        throw new Error(payload.error || 'Failed to delete booking.');
      }

      setBookings((prev) => prev.filter((item) => item._id !== booking._id));
      if (selectedBooking?._id === booking._id) {
        setSelectedBooking(null);
      }
      setStatusMsg(`Booking ${booking.ticketId} deleted.`);
      window.setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId('');
    }
  };

  const filteredBookings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;

      const isPaid = b.paymentStatus === 'Paid';
      if (paymentFilter === 'Paid Only' && !isPaid) return false;
      if (paymentFilter === 'Unpaid' && isPaid) return false;

      if (!q) return true;
      return (
        b.ticketId?.toLowerCase().includes(q) ||
        b.customerName?.toLowerCase().includes(q) ||
        b.phone?.toLowerCase().includes(q) ||
        b.email?.toLowerCase().includes(q) ||
        b.razorpayPaymentId?.toLowerCase().includes(q) ||
        b.cityPincode?.toLowerCase().includes(q) ||
        b.purifierModel?.toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, paymentFilter, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">Service Bookings</h2>
          <p className="text-sm text-slate-600">
            Review customer tickets, online Razorpay payments, and technician dispatch status.
          </p>
        </div>

        <button
          type="button"
          onClick={loadBookings}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#C2D7EA] bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:border-ocean hover:bg-ice hover:text-ocean"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters & Search */}
      <div className="space-y-3 rounded-2xl border border-[#DCE8F3] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 font-display text-xs font-semibold transition-colors ${
                  statusFilter === filter
                    ? 'bg-ocean text-white'
                    : 'bg-ice text-slate-600 hover:text-navy'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ticket, name, phone, email, payment ID…"
              className="h-9 w-full rounded-lg border border-[#C2D7EA] bg-ice pr-3 pl-9 text-xs text-navy focus:border-ocean focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Quick Payment Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#EEF4FA] pt-3">
          <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Payment:
          </span>
          {PAYMENT_FILTERS.map((pf) => (
            <button
              key={pf}
              type="button"
              onClick={() => setPaymentFilter(pf)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                paymentFilter === pf
                  ? 'border-navy bg-navy text-white'
                  : 'border-[#DCE8F3] bg-white text-slate-600 hover:bg-ice'
              }`}
            >
              {pf}
            </button>
          ))}
        </div>
      </div>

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

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-2xl border border-[#DCE8F3] bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCE8F3] bg-ice text-[11px] font-bold tracking-wider text-slate-600 uppercase">
                <th className="px-4 py-3.5">Ticket</th>
                <th className="px-4 py-3.5">Customer &amp; Contact</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Model &amp; Service</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Preferred Date</th>
                <th className="px-4 py-3.5">Assigned Team</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4FA]">
              {!loading && filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-sm text-slate-500">
                    No bookings match the current filter.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => {
                  const thumbUrl = resolvePurifierImage(booking.purifierModel, purifiers);
                  const payStatus = booking.paymentStatus || 'Unpaid';
                  const displayPlan = booking.amsPlan || booking.planName || '';

                  return (
                    <tr key={booking._id} className="hover:bg-ice/60">
                      <td className="px-4 py-3.5 font-display font-bold text-ocean whitespace-nowrap">
                        {booking.ticketId}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-navy">{booking.customerName}</div>
                        <div className="text-xs text-slate-600">{booking.phone}</div>
                        <div className="max-w-[180px] truncate text-[11px] text-slate-400">
                          {booking.email || '—'}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-700">{booking.cityPincode}</td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={thumbUrl}
                            alt={booking.purifierModel}
                            className="h-9 w-9 shrink-0 rounded-lg border border-[#DCE8F3] bg-[#0B192C] object-cover"
                          />
                          <div>
                            <div className="font-medium text-navy">{booking.purifierModel}</div>
                            <div className="text-xs text-slate-500">
                              {booking.serviceType}
                              {displayPlan ? ` · ${displayPlan}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                              PAYMENT_BADGE_STYLES[payStatus] || PAYMENT_BADGE_STYLES.Pending
                            }`}
                          >
                            {payStatus}
                          </span>
                          <span className="font-display text-xs font-bold text-navy">
                            {booking.amountPaid > 0 ? formatINR(booking.amountPaid) : '—'}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          {truncateId(booking.razorpayPaymentId)}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                        {booking.preferredDate
                          ? new Date(booking.preferredDate).toLocaleDateString('en-IN')
                          : 'ASAP'}
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          value={booking.assignedTeam || ''}
                          disabled={assigningId === booking._id}
                          onChange={(e) => handleTeamReassign(booking._id, e.target.value)}
                          aria-label={`Assign team for ${booking.ticketId}`}
                          className="h-8 max-w-[165px] cursor-pointer rounded-lg border border-[#C2D7EA] bg-ice px-2 text-xs font-semibold text-navy focus:border-ocean focus:bg-white focus:outline-none"
                        >
                          <option value="">Unassigned</option>
                          {teams.map((t) => (
                            <option key={t._id} value={t._id}>
                              {t.name} ({t.status})
                            </option>
                          ))}
                        </select>
                        {booking.assignedTeamPhone && (
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {booking.assignedTeamPhone}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          value={booking.status}
                          disabled={updatingId === booking._id}
                          onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                          aria-label={`Update status for ${booking.ticketId}`}
                          className={`h-8 cursor-pointer rounded-lg border px-2.5 text-xs font-bold focus:outline-none ${
                            STATUS_BADGE_STYLES[booking.status] || STATUS_BADGE_STYLES.Pending
                          }`}
                        >
                          {ROW_STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedBooking(booking)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#C2D7EA] bg-white px-2.5 py-1.5 text-xs font-semibold text-navy transition-colors hover:border-ocean hover:bg-ice hover:text-ocean"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>

                          <button
                            type="button"
                            disabled={deletingId === booking._id}
                            onClick={() => handleDeleteBooking(booking)}
                            aria-label={`Delete booking ${booking.ticketId}`}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DCE8F3] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Booking Details Modal */}
      {selectedBooking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Booking details for ${selectedBooking.ticketId}`}
          onClick={() => setSelectedBooking(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#DCE8F3] bg-white shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between bg-[#0B192C] px-6 py-4 text-white">
              <div>
                <span className="block text-[11px] font-bold tracking-wider text-sky-300 uppercase">
                  Full Booking Details
                </span>
                <h3 className="font-display text-xl font-extrabold text-white">
                  Ticket {selectedBooking.ticketId}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-5 p-6">
              {/* Purifier & Service Banner */}
              <div className="flex items-center gap-4 rounded-xl border border-[#DCE8F3] bg-ice p-4">
                <img
                  src={resolvePurifierImage(selectedBooking.purifierModel, purifiers)}
                  alt={selectedBooking.purifierModel}
                  className="h-16 w-16 shrink-0 rounded-xl border border-[#DCE8F3] bg-[#0B192C] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold tracking-wide text-ocean uppercase">
                    {selectedBooking.serviceType}
                  </div>
                  <div className="font-display text-lg font-extrabold text-navy">
                    {selectedBooking.purifierModel}
                  </div>
                  <div className="text-xs text-slate-600">
                    AMS Plan:{' '}
                    <strong className="text-navy">
                      {selectedBooking.amsPlan || selectedBooking.planName || 'Standard'}
                    </strong>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${
                    STATUS_BADGE_STYLES[selectedBooking.status] || STATUS_BADGE_STYLES.Pending
                  }`}
                >
                  {selectedBooking.status}
                </span>
              </div>

              {/* Customer Details */}
              <div>
                <h4 className="mb-2 text-xs font-bold tracking-wider text-ocean uppercase">
                  Customer Information
                </h4>
                <dl className="grid grid-cols-1 gap-2 rounded-xl border border-[#E6EFF7] bg-[#FAFCFE] p-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-500">Customer Name</dt>
                    <dd className="font-semibold text-navy">{selectedBooking.customerName}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Phone</dt>
                    <dd className="font-semibold text-navy">{selectedBooking.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Email</dt>
                    <dd className="font-semibold text-navy">{selectedBooking.email || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">City / Pincode</dt>
                    <dd className="font-semibold text-navy">{selectedBooking.cityPincode}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Preferred Visit Date</dt>
                    <dd className="font-semibold text-navy">
                      {selectedBooking.preferredDate
                        ? new Date(selectedBooking.preferredDate).toLocaleDateString('en-IN')
                        : 'ASAP'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Booked On</dt>
                    <dd className="font-semibold text-navy">
                      {selectedBooking.createdAt
                        ? new Date(selectedBooking.createdAt).toLocaleString('en-IN')
                        : '—'}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Assigned Service Team Details */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold tracking-wider text-ocean uppercase">
                    Assigned Service &amp; Installation Team
                  </h4>
                  <select
                    value={selectedBooking.assignedTeam || ''}
                    disabled={assigningId === selectedBooking._id}
                    onChange={(e) => handleTeamReassign(selectedBooking._id, e.target.value)}
                    aria-label="Reassign team in modal"
                    className="h-7 cursor-pointer rounded-lg border border-[#C2D7EA] bg-white px-2 text-xs font-semibold text-navy focus:border-ocean focus:outline-none"
                  >
                    <option value="">Unassigned</option>
                    {teams.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.name} ({t.status})
                      </option>
                    ))}
                  </select>
                </div>
                <dl className="grid grid-cols-1 gap-2 rounded-xl border border-[#C9DFEF] bg-ice p-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-500">Team Name</dt>
                    <dd className="font-semibold text-navy">
                      {selectedBooking.assignedTeamName || 'Unassigned'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Contact Phone</dt>
                    <dd className="font-semibold text-navy">
                      {selectedBooking.assignedTeamPhone || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Team Leader</dt>
                    <dd className="font-semibold text-navy">
                      {selectedBooking.assignedTeamLead || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Assigned At</dt>
                    <dd className="font-semibold text-navy">
                      {selectedBooking.assignedAt
                        ? new Date(selectedBooking.assignedAt).toLocaleString('en-IN')
                        : '—'}
                    </dd>
                  </div>
                  <div className="border-t border-[#D8E7F4] pt-2 sm:col-span-2">
                    <dt className="mb-1 text-slate-500">Team Workers / Technicians</dt>
                    <dd>
                      {Array.isArray(selectedBooking.assignedTeamWorkers) &&
                      selectedBooking.assignedTeamWorkers.length > 0 ? (
                        <ul className="space-y-1">
                          {selectedBooking.assignedTeamWorkers.map((worker, idx) => (
                            <li
                              key={idx}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-xs text-navy"
                            >
                              <span>
                                <strong>{worker.name}</strong>
                                {worker.role ? (
                                  <span className="text-slate-500"> ({worker.role})</span>
                                ) : null}
                              </span>
                              {worker.phone ? (
                                <span className="font-mono text-ocean">{worker.phone}</span>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-slate-500">No individual workers listed</span>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Payment Transaction Details */}
              <div>
                <h4 className="mb-2 text-xs font-bold tracking-wider text-ocean uppercase">
                  Payment Transaction Record
                </h4>
                <dl className="grid grid-cols-1 gap-2 rounded-xl border border-[#E6EFF7] bg-[#FAFCFE] p-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-500">Payment Status</dt>
                    <dd className="mt-0.5">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          PAYMENT_BADGE_STYLES[selectedBooking.paymentStatus || 'Unpaid'] ||
                          PAYMENT_BADGE_STYLES.Pending
                        }`}
                      >
                        {selectedBooking.paymentStatus || 'Unpaid'}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Amount Paid</dt>
                    <dd className="font-display text-sm font-extrabold text-navy">
                      {selectedBooking.amountPaid > 0
                        ? formatINR(selectedBooking.amountPaid)
                        : '₹0 (Pay on Visit)'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Razorpay Order ID</dt>
                    <dd className="font-mono text-navy">
                      {selectedBooking.razorpayOrderId || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Razorpay Payment ID</dt>
                    <dd className="font-mono text-navy">
                      {selectedBooking.razorpayPaymentId || '—'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EFF7] bg-ice px-6 py-3.5">
              <button
                type="button"
                disabled={deletingId === selectedBooking._id}
                onClick={() => handleDeleteBooking(selectedBooking)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 font-display text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deletingId === selectedBooking._id ? 'Deleting…' : 'Delete Booking'}
              </button>

              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="cursor-pointer rounded-lg bg-[#0B192C] px-5 py-2 font-display text-xs font-semibold text-white hover:bg-[#132640]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
