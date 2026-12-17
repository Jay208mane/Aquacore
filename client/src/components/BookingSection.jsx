import { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Gauge,
  Loader2,
  Mail,
  MessageCircle,
  PhoneCall,
  ReceiptText,
  Search,
  X,
} from 'lucide-react';
import {
  BOOKING_HIGHLIGHTS,
  FALLBACK_AMS_PLANS,
  FALLBACK_PURIFIERS,
  SERVICE_TYPE_OPTIONS,
} from '../data/mockData';
import { formatINR } from '../utils/formatCurrency';
import { resolvePurifierImage } from '../utils/purifierImage';
import DummyRazorpayModal from './DummyRazorpayModal';

const HIGHLIGHT_ICONS = {
  badgeCheck: BadgeCheck,
  gauge: Gauge,
  receipt: ReceiptText,
};

const INITIAL_FORM = {
  customerName: '',
  phone: '',
  email: '',
  cityPincode: '',
  purifierModel: '',
  serviceType: '',
  amsPlan: '',
  preferredDate: '',
};

function getLast10Digits(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

export default function BookingSection({
  purifierModels,
  amsPlans,
  selectedModel,
  selectedPlan,
  selectionNote,
  onClearSelection,
  settings,
}) {
  const helpline = settings?.helplineNumber || '1800-419-7873';
  const [activeTab, setActiveTab] = useState('book');
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [savedBooking, setSavedBooking] = useState(null);
  const [copiedTicket, setCopiedTicket] = useState(false);

  // Dummy Razorpay Checkout Modal state
  const [checkoutOrder, setCheckoutOrder] = useState(null);

  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState(null);

  const catalogPurifiers = useMemo(
    () =>
      Array.isArray(purifierModels) && purifierModels.length > 0
        ? purifierModels
        : FALLBACK_PURIFIERS,
    [purifierModels]
  );

  const catalogPlans = useMemo(
    () => (Array.isArray(amsPlans) && amsPlans.length > 0 ? amsPlans : FALLBACK_AMS_PLANS),
    [amsPlans]
  );

  const modelOptions = useMemo(
    () => [...catalogPurifiers.map((p) => p.name), 'Other Brand (Kent / Pureit / AO Smith / LG)'],
    [catalogPurifiers]
  );

  const planOptions = useMemo(() => {
    const options = [];
    catalogPlans.forEach((plan) => {
      options.push({
        label: `${plan.name} (1-Yr)`,
        price: Number(plan.pricePerYear || 0),
      });
      options.push({
        label: `${plan.name} (2-Yr)`,
        price: Math.round(Number(plan.pricePerYear || 0) * 2 * 0.88),
      });
    });
    return options;
  }, [catalogPlans]);

  // Sync external purifier/plan selections into the controlled form
  useEffect(() => {
    if (!selectedModel && !selectedPlan) return;
    setActiveTab('book');
    setSavedBooking(null);
    setErrorMessage('');
    setFormData((prev) => ({
      ...prev,
      purifierModel: selectedModel || prev.purifierModel,
      amsPlan: selectedPlan?.label || prev.amsPlan,
      serviceType: selectedPlan ? 'New AMS' : prev.serviceType || (selectedModel ? 'Demo' : ''),
    }));
  }, [selectedModel, selectedPlan]);

  // Compute exact INR payable for selected AMS plan
  const activePlanAmount = useMemo(() => {
    if (!formData.amsPlan) return 0;
    if (selectedPlan && selectedPlan.label === formData.amsPlan) {
      return Number(selectedPlan.price || 0);
    }
    const matched = planOptions.find((opt) => opt.label === formData.amsPlan);
    return matched ? matched.price : 0;
  }, [formData.amsPlan, selectedPlan, planOptions]);

  const selectedPurifierImage = useMemo(
    () => resolvePurifierImage(formData.purifierModel || 'Compact', catalogPurifiers),
    [formData.purifierModel, catalogPurifiers]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setErrorMessage('');
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    const customerName = formData.customerName.trim();
    const phone = formData.phone.trim();
    const email = formData.email.trim();
    const cityPincode = formData.cityPincode.trim();

    if (
      !customerName ||
      phone.replace(/\D/g, '').length < 7 ||
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !cityPincode ||
      !formData.purifierModel ||
      !formData.serviceType
    ) {
      setErrorMessage(
        'Please complete Name, valid Phone, valid Email, City/Pincode, Purifier Model, and Service Type.'
      );
      return;
    }

    // Paid AMS checkout flow via Razorpay (Dummy/Live)
    if (activePlanAmount > 0) {
      setSubmitting(true);
      try {
        const res = await fetch('/api/payments/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: activePlanAmount,
            amsPlan: formData.amsPlan,
            purifierModel: formData.purifierModel,
          }),
        });
        const orderPayload = await res.json();
        if (!res.ok) {
          throw new Error(orderPayload.error || 'Could not initiate payment order.');
        }
        setCheckoutOrder(orderPayload);
      } catch (err) {
        setErrorMessage(
          `${err.message} (For urgent support while offline, call ${helpline}.)`
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Free/Inspection service booking flow -> POST /api/bookings
    setSubmitting(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          customerName,
          phone,
          email,
          cityPincode,
          purifierModel: formData.purifierModel,
          serviceType: formData.serviceType,
          amsPlan: formData.amsPlan || '',
          preferredDate: formData.preferredDate || null,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Booking service returned an error.');
      }

      const record = payload.booking || payload.data || {
        ...formData,
        ticketId: payload.ticketId,
        status: 'Pending',
        amountPaid: 0,
        paymentStatus: 'Pending',
      };
      setSavedBooking({
        ...record,
        emailSent: Boolean(payload.emailSent),
      });
      setCopiedTicket(false);
    } catch (err) {
      const fallbackMsg =
        err.name === 'AbortError'
          ? `Booking server timed out. Check that the Express server and MongoDB are running, or call ${helpline} for immediate dispatch.`
          : `${err.message} (For urgent leaks while offline, call ${helpline}.)`;
      setErrorMessage(fallbackMsg);
    } finally {
      window.clearTimeout(timeoutId);
      setSubmitting(false);
    }
  };

  // Called when DummyRazorpayModal finishes payment
  const handlePaymentSuccess = async (paymentIds) => {
    setCheckoutOrder(null);
    setSubmitting(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...paymentIds,
          bookingData: {
            customerName: formData.customerName.trim(),
            phone: formData.phone.trim(),
            email: formData.email.trim(),
            cityPincode: formData.cityPincode.trim(),
            purifierModel: formData.purifierModel,
            serviceType: formData.serviceType,
            amsPlan: formData.amsPlan,
            amountPaid: activePlanAmount,
            preferredDate: formData.preferredDate || null,
          },
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.error || 'Payment verification failed.');
      }

      setSavedBooking({
        ...payload.booking,
        emailSent: Boolean(payload.emailSent),
      });
      setCopiedTicket(false);
    } catch (err) {
      setErrorMessage(err.message || 'Could not finalize paid booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setSavedBooking(null);
    setCopiedTicket(false);
    setErrorMessage('');
    onClearSelection?.();
  };

  const handleCopyTicket = async () => {
    if (!savedBooking?.ticketId) return;
    try {
      await navigator.clipboard.writeText(savedBooking.ticketId);
      setCopiedTicket(true);
      window.setTimeout(() => setCopiedTicket(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleLookup = async (event) => {
    event.preventDefault();
    const query = lookupQuery.trim();
    if (!query) {
      setLookupError('Enter a Ticket ID (e.g., AC-1024) or your phone number.');
      return;
    }

    setLookupLoading(true);
    setLookupError('');
    setLookupResult(null);

    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(query)}`);
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'No matching booking found.');
      }
      setLookupResult(payload.data);
    } catch (err) {
      setLookupError(err.message || 'Unable to reach booking lookup service.');
    } finally {
      setLookupLoading(false);
    }
  };

  const inputClasses =
    'h-11 w-full rounded-[10px] border border-white/15 bg-[#07111F] px-3.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-[#00B4D8] focus:bg-[#09182B] focus:ring-3 focus:ring-[#00B4D8]/20 focus:outline-none';

  return (
    <section id="booking" className="border-y border-white/10 bg-[#0B192C] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-[24px] border border-white/12 bg-[#0E1E33] shadow-[0_24px_60px_rgba(0,0,0,0.45)] lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left Practical Highlights Column */}
          <div className="flex flex-col border-b border-white/10 bg-[#07111F] p-7 text-white sm:p-10 lg:border-r lg:border-b-0">
            <span className="mb-4 inline-block self-start rounded-full border border-[#00B4D8]/30 bg-[#00B4D8]/10 px-3.5 py-1.5 text-xs font-bold tracking-wider text-[#00B4D8] uppercase">
              Doorstep Service Desk
            </span>

            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Book Technician Visit or Enroll in AMS
            </h2>

            <p className="mt-3.5 text-sm leading-relaxed text-slate-300 sm:text-base">
              Available for AquaCore purifiers and multi-brand RO systems (Kent, Pureit, AO Smith,
              LG, Livpure). Instant HTML email receipt with purifier details on every booking.
            </p>

            <ul className="my-8 grid gap-5">
              {BOOKING_HIGHLIGHTS.map((item) => {
                const Icon = HIGHLIGHT_ICONS[item.icon] || BadgeCheck;
                return (
                  <li key={item.title} className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#00B4D8]/25 bg-[#0077B6]/25 text-[#00B4D8]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <strong className="block font-display text-base font-bold text-white">
                        {item.title}
                      </strong>
                      <span className="mt-0.5 block text-sm leading-relaxed text-slate-300">
                        {item.description}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-auto flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-xs text-slate-200 sm:text-sm">
              <div className="flex items-center gap-2.5">
                <PhoneCall className="h-4 w-4 shrink-0 text-[#00B4D8]" />
                <span>Urgent leak? Call {helpline}</span>
              </div>
              <span className="rounded-lg bg-[#0077B6] px-2.5 py-1 font-display text-xs font-bold text-white whitespace-nowrap">
                2-Hr Urgent SLA
              </span>
            </div>
          </div>

          {/* Right Controlled React Form */}
          <div className="flex flex-col justify-center bg-[#0E1E33] p-7 sm:p-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-extrabold text-white">
                  {activeTab === 'book' ? 'Schedule Service / AMS' : 'Track Ticket Status'}
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  {activeTab === 'book'
                    ? 'Receive an instant AC-XXXX ticket ID and HTML email receipt.'
                    : 'Enter your Ticket ID or registered phone number.'}
                </p>
              </div>

              <div className="inline-flex rounded-[10px] border border-white/15 bg-[#07111F] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('book')}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 font-display text-xs font-semibold transition-all ${
                    activeTab === 'book'
                      ? 'bg-[#0077B6] text-white shadow-2xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Book Service
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('track')}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 font-display text-xs font-semibold transition-all ${
                    activeTab === 'track'
                      ? 'bg-[#0077B6] text-white shadow-2xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Track Ticket
                </button>
              </div>
            </div>

            {activeTab === 'track' ? (
              <div>
                <form onSubmit={handleLookup} className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={lookupQuery}
                    onChange={(e) => {
                      setLookupQuery(e.target.value);
                      setLookupError('');
                    }}
                    placeholder="Ticket ID (e.g., AC-1024) or Phone"
                    className={`flex-1 ${inputClasses}`}
                  />
                  <button
                    type="submit"
                    disabled={lookupLoading}
                    className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#0077B6] px-5 font-display text-sm font-semibold text-white transition-all hover:bg-[#0096C7] active:scale-[0.98] disabled:opacity-60"
                  >
                    {lookupLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    Check Status
                  </button>
                </form>

                {lookupError && (
                  <p className="mt-3 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-sm font-semibold text-amber-200">
                    {lookupError}
                  </p>
                )}

                {lookupResult && (
                  <div className="mt-5 rounded-2xl border border-white/15 bg-[#07111F] p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span className="font-display text-lg font-extrabold text-[#00B4D8]">
                        {lookupResult.ticketId}
                      </span>
                      <span className="rounded-full bg-[#00B4D8]/15 px-3 py-1 text-xs font-bold text-[#00B4D8]">
                        {lookupResult.status}
                      </span>
                    </div>
                    <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-xs text-slate-400">Customer</dt>
                        <dd className="font-semibold text-white">{lookupResult.customerName}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-400">City / Pincode</dt>
                        <dd className="font-semibold text-white">{lookupResult.cityPincode}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-400">Purifier Model</dt>
                        <dd className="font-semibold text-white">{lookupResult.purifierModel}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-400">Service &amp; Payment</dt>
                        <dd className="font-semibold text-white">
                          {lookupResult.serviceType}
                          {lookupResult.amsPlan || lookupResult.planName
                            ? ` · ${lookupResult.amsPlan || lookupResult.planName}`
                            : ''}
                          {lookupResult.amountPaid > 0
                            ? ` (${formatINR(lookupResult.amountPaid)} · ${lookupResult.paymentStatus})`
                            : ''}
                        </dd>
                      </div>
                      {lookupResult.assignedTeamName && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-slate-400">Assigned Service Team</dt>
                          <dd className="font-semibold text-[#00B4D8]">
                            {lookupResult.assignedTeamName}
                            {lookupResult.assignedTeamLead
                              ? ` (Team Leader: ${lookupResult.assignedTeamLead})`
                              : ''}
                            {lookupResult.assignedTeamPhone
                              ? ` · ${lookupResult.assignedTeamPhone}`
                              : ''}
                          </dd>
                          {Array.isArray(lookupResult.assignedTeamWorkers) &&
                            lookupResult.assignedTeamWorkers.length > 0 && (
                              <ul className="mt-1.5 space-y-1 text-xs text-slate-200">
                                {lookupResult.assignedTeamWorkers.map((worker, idx) => (
                                  <li key={idx}>
                                    • {worker.name}
                                    {worker.role ? ` (${worker.role})` : ''}
                                    {worker.phone ? ` · ${worker.phone}` : ''}
                                  </li>
                                ))}
                              </ul>
                            )}
                        </div>
                      )}
                    </dl>
                  </div>
                )}
              </div>
            ) : (
              <>
                {selectionNote && !savedBooking && (
                  <div className="mb-4 flex items-center justify-between gap-3 rounded-[10px] border border-[#00B4D8]/30 bg-[#00B4D8]/10 px-3.5 py-2.5 text-xs font-semibold text-slate-100 sm:text-sm">
                    <span>{selectionNote}</span>
                    <button
                      type="button"
                      onClick={() => {
                        onClearSelection?.();
                        setFormData((prev) => ({
                          ...prev,
                          purifierModel: '',
                          serviceType: '',
                          amsPlan: '',
                        }));
                      }}
                      aria-label="Clear selection"
                      className="cursor-pointer rounded p-0.5 text-[#00B4D8] hover:bg-white/10"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {savedBooking ? (
                  <div className="py-2">
                    <div className="text-center">
                      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#00B4D8]/15 text-[#00B4D8]">
                        <CheckCircle2 className="h-8 w-8" />
                      </div>
                      <h4 className="font-display text-2xl font-extrabold text-white">
                        Booking Confirmed
                      </h4>

                      {/* Ticket ID + Copy + WhatsApp Actions */}
                      <div className="mt-4 flex flex-col items-center gap-2.5">
                        <div className="inline-flex flex-wrap items-center justify-center gap-2.5">
                          <div className="inline-flex items-center gap-3 rounded-[10px] border border-white/15 bg-[#07111F] px-4 py-2">
                            <span className="text-xs font-semibold text-slate-400">Ticket ID</span>
                            <strong className="font-display text-base font-bold text-[#00B4D8]">
                              {savedBooking.ticketId}
                            </strong>
                          </div>

                          <button
                            type="button"
                            onClick={handleCopyTicket}
                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] border border-white/20 bg-white/5 px-3.5 text-xs font-semibold text-white transition-colors hover:border-[#00B4D8] hover:bg-white/10"
                          >
                            {copiedTicket ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5 text-[#00B4D8]" />
                                Copy Ticket ID
                              </>
                            )}
                          </button>

                          <a
                            href={`https://wa.me/91${getLast10Digits(
                              savedBooking.phone
                            )}?text=${encodeURIComponent(
                              `AquaCore Booking Confirmation\nTicket ID: ${savedBooking.ticketId}\nName: ${savedBooking.customerName}\nModel: ${savedBooking.purifierModel}\nService: ${savedBooking.serviceType}\nAMS Plan: ${savedBooking.amsPlan || savedBooking.planName || 'Standard'}\nAmount Paid: ${formatINR(savedBooking.amountPaid || 0)} (${savedBooking.paymentStatus || 'Pending'})\nLocation: ${savedBooking.cityPincode}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-emerald-400/35 bg-emerald-500/15 px-3.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Send to WhatsApp
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Compact Complete Summary Box */}
                    <dl className="mt-5 grid grid-cols-1 gap-x-4 gap-y-2 rounded-2xl border border-white/12 bg-[#07111F] p-4 text-xs sm:grid-cols-2">
                      <div>
                        <dt className="text-slate-400">Name</dt>
                        <dd className="font-semibold text-white">{savedBooking.customerName}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Phone</dt>
                        <dd className="font-semibold text-white">{savedBooking.phone}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Email</dt>
                        <dd className="truncate font-semibold text-white">{savedBooking.email || '—'}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">City / Pincode</dt>
                        <dd className="font-semibold text-white">{savedBooking.cityPincode}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Preferred Visit Date</dt>
                        <dd className="font-semibold text-white">
                          {savedBooking.preferredDate
                            ? new Date(savedBooking.preferredDate).toLocaleDateString('en-IN')
                            : 'Next available slot'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Purifier Model</dt>
                        <dd className="font-semibold text-white">{savedBooking.purifierModel}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Service Type</dt>
                        <dd className="font-semibold text-white">{savedBooking.serviceType}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">AMS Plan</dt>
                        <dd className="font-semibold text-white">
                          {savedBooking.amsPlan || savedBooking.planName || 'Standard'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Payment ID</dt>
                        <dd className="font-semibold text-white">
                          {savedBooking.razorpayPaymentId || 'N/A (Pay on Visit)'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Amount Paid</dt>
                        <dd className="font-semibold text-[#00B4D8]">
                          {formatINR(savedBooking.amountPaid || 0)} ({savedBooking.paymentStatus || 'Pending'})
                        </dd>
                      </div>
                      {savedBooking.assignedTeamName && (
                        <div className="mt-1 border-t border-white/10 pt-2 sm:col-span-2">
                          <dt className="text-slate-400">Assigned Service &amp; Fitting Team</dt>
                          <dd className="font-semibold text-[#00B4D8]">
                            {savedBooking.assignedTeamName}
                            {savedBooking.assignedTeamLead
                              ? ` (Team Leader: ${savedBooking.assignedTeamLead})`
                              : ''}
                            {savedBooking.assignedTeamPhone
                              ? ` · ${savedBooking.assignedTeamPhone}`
                              : ''}
                          </dd>
                          {Array.isArray(savedBooking.assignedTeamWorkers) &&
                            savedBooking.assignedTeamWorkers.length > 0 && (
                              <div className="mt-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-200">
                                <div className="mb-1 font-semibold text-white">
                                  Assigned Team Workers:
                                </div>
                                <ul className="space-y-1">
                                  {savedBooking.assignedTeamWorkers.map((worker, idx) => (
                                    <li key={idx} className="flex flex-wrap justify-between gap-2">
                                      <span>
                                        {idx + 1}. {worker.name}
                                        {worker.role ? ` (${worker.role})` : ''}
                                      </span>
                                      {worker.phone && (
                                        <span className="text-[#00B4D8]">{worker.phone}</span>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                        </div>
                      )}
                    </dl>

                    {/* Live Email Receipt Status Line */}
                    <div className="mt-4 text-center text-xs">
                      {savedBooking.emailSent ? (
                        <p className="inline-flex items-center justify-center gap-1.5 font-medium text-emerald-300">
                          <Mail className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Full booking receipt with purifier image and payment details has been
                            sent to {savedBooking.email}.
                          </span>
                        </p>
                      ) : (
                        <p className="text-amber-300">
                          Booking saved! Please copy your Ticket ID (email delivery is currently
                          unavailable).
                        </p>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-white/25 bg-white/5 px-5 py-2.5 font-display text-sm font-semibold text-white transition-colors hover:border-[#00B4D8] hover:bg-white/10"
                      >
                        Book Another Request
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLookupQuery(savedBooking.ticketId);
                          setLookupResult(savedBooking);
                          setActiveTab('track');
                        }}
                        className="inline-flex cursor-pointer items-center justify-center rounded-[10px] bg-[#0077B6] px-5 py-2.5 font-display text-sm font-semibold text-white hover:bg-[#0096C7]"
                      >
                        View Ticket Status
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="grid gap-4">
                    {/* Compact Order Summary Strip when an AMS Plan is selected */}
                    {activePlanAmount > 0 && (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-[#00B4D8]/35 bg-[#07111F] p-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={selectedPurifierImage}
                            alt={formData.purifierModel || 'Purifier'}
                            className="h-12 w-12 rounded-lg border border-white/10 bg-[#0B192C] object-cover"
                          />
                          <div>
                            <div className="font-display text-xs font-bold text-white sm:text-sm">
                              {formData.amsPlan}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {formData.purifierModel || 'Select purifier below'}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="block text-[10px] font-semibold text-slate-400 uppercase">
                            Total
                          </span>
                          <span className="font-display text-lg font-extrabold text-[#00B4D8]">
                            {formatINR(activePlanAmount)}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="customer-name"
                          className="text-xs font-semibold text-slate-200 sm:text-sm"
                        >
                          Name *
                        </label>
                        <input
                          id="customer-name"
                          name="customerName"
                          type="text"
                          value={formData.customerName}
                          onChange={handleChange}
                          placeholder="e.g., Rohan Kulkarni"
                          autoComplete="name"
                          required
                          className={inputClasses}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="customer-phone"
                          className="text-xs font-semibold text-slate-200 sm:text-sm"
                        >
                          Phone *
                        </label>
                        <input
                          id="customer-phone"
                          name="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="e.g., +91 98201 44510"
                          autoComplete="tel"
                          required
                          className={inputClasses}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="customer-email"
                          className="text-xs font-semibold text-slate-200 sm:text-sm"
                        >
                          Email *
                        </label>
                        <input
                          id="customer-email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="e.g., rohan@example.com"
                          autoComplete="email"
                          required
                          className={inputClasses}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="customer-location"
                          className="text-xs font-semibold text-slate-200 sm:text-sm"
                        >
                          City / Pincode *
                        </label>
                        <input
                          id="customer-location"
                          name="cityPincode"
                          type="text"
                          value={formData.cityPincode}
                          onChange={handleChange}
                          placeholder="e.g., Pune — 411038"
                          required
                          className={inputClasses}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="purifier-model"
                          className="text-xs font-semibold text-slate-200 sm:text-sm"
                        >
                          Purifier Brand / Model *
                        </label>
                        <select
                          id="purifier-model"
                          name="purifierModel"
                          value={formData.purifierModel}
                          onChange={handleChange}
                          required
                          className={`${inputClasses} cursor-pointer`}
                        >
                          <option value="">Select purifier model</option>
                          {modelOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="service-type"
                          className="text-xs font-semibold text-slate-200 sm:text-sm"
                        >
                          Service Type *
                        </label>
                        <select
                          id="service-type"
                          name="serviceType"
                          value={formData.serviceType}
                          onChange={handleChange}
                          required
                          className={`${inputClasses} cursor-pointer`}
                        >
                          <option value="">Select service type</option>
                          {SERVICE_TYPE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="ams-plan"
                          className="text-xs font-semibold text-slate-200 sm:text-sm"
                        >
                          AMS Plan (Optional Pay Online)
                        </label>
                        <select
                          id="ams-plan"
                          name="amsPlan"
                          value={formData.amsPlan}
                          onChange={handleChange}
                          className={`${inputClasses} cursor-pointer`}
                        >
                          <option value="">No prepaid plan (Pay on visit)</option>
                          {planOptions.map((opt) => (
                            <option key={opt.label} value={opt.label}>
                              {opt.label} — {formatINR(opt.price)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="preferred-date"
                          className="text-xs font-semibold text-slate-200 sm:text-sm"
                        >
                          Preferred Visit Date
                        </label>
                        <input
                          id="preferred-date"
                          name="preferredDate"
                          type="date"
                          value={formData.preferredDate}
                          onChange={handleChange}
                          className={`${inputClasses} [color-scheme:dark]`}
                        />
                      </div>
                    </div>

                    {errorMessage && (
                      <p
                        role="alert"
                        className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-200 sm:text-sm"
                      >
                        {errorMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0077B6] px-6 py-3.5 font-display text-sm font-semibold text-white shadow-lg shadow-[#0077B6]/30 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#0096C7] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65 sm:text-base"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : activePlanAmount > 0 ? (
                        <CreditCard className="h-4 w-4" />
                      ) : null}
                      {submitting
                        ? 'Processing...'
                        : activePlanAmount > 0
                        ? `Pay ${formatINR(activePlanAmount)} & Book Service`
                        : 'Submit Service Request'}
                    </button>

                    <p className="text-center text-xs text-slate-400">
                      {activePlanAmount > 0
                        ? 'Instant HTML email receipt sent immediately after payment.'
                        : 'Pay only after inspection or cartridge installation · Instant email receipt.'}
                    </p>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Dummy Razorpay Checkout Modal */}
      <DummyRazorpayModal
        isOpen={Boolean(checkoutOrder)}
        order={checkoutOrder}
        amountInr={activePlanAmount}
        planName={formData.amsPlan || formData.serviceType}
        purifierModel={formData.purifierModel}
        customerName={formData.customerName}
        customerEmail={formData.email}
        customerPhone={formData.phone}
        onSuccess={handlePaymentSuccess}
        onClose={() => setCheckoutOrder(null)}
      />
    </section>
  );
}
