import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CreditCard,
  Loader2,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { formatINR } from '../utils/formatCurrency';

const PAYMENT_TABS = [
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'netbanking', label: 'NetBanking', icon: Building2 },
];

const NETBANKING_BANKS = ['HDFC', 'ICICI', 'SBI', 'Axis'];

export default function DummyRazorpayModal({
  isOpen,
  order,
  amountInr,
  planName,
  purifierModel,
  customerName,
  customerEmail,
  customerPhone,
  onSuccess,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState('upi');
  const [upiId, setUpiId] = useState('success@razorpay');
  const [showQr, setShowQr] = useState(false);

  const [cardNumber, setCardNumber] = useState('4111 1111 1111 1111');
  const [cardExpiry, setCardExpiry] = useState('12/29');
  const [cardCvv, setCardCvv] = useState('424');

  const [selectedBank, setSelectedBank] = useState('HDFC');
  const [processing, setProcessing] = useState(false);
  const [failureMsg, setFailureMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    setFailureMsg('');
    setProcessing(false);
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !processing) onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, processing, onClose]);

  if (!isOpen || !order) return null;

  const handlePay = () => {
    setFailureMsg('');

    if (activeTab === 'upi' && !showQr && !upiId.trim()) {
      setFailureMsg('Please enter a valid UPI ID (e.g., success@razorpay).');
      return;
    }
    if (
      activeTab === 'card' &&
      (!cardNumber.trim() || !cardExpiry.trim() || cardCvv.trim().length < 3)
    ) {
      setFailureMsg('Please enter dummy card number, expiry, and 3-digit CVV.');
      return;
    }

    setProcessing(true);
    window.setTimeout(() => {
      const suffix = Math.random().toString(36).slice(2, 10).toUpperCase();
      setProcessing(false);
      onSuccess?.({
        razorpay_order_id: order.orderId,
        razorpay_payment_id: `pay_DEMO_${suffix}`,
        razorpay_signature: 'sig_demo_verified',
      });
    }, 1500);
  };

  const handleSimulateFailure = () => {
    setFailureMsg('');
    setProcessing(true);
    window.setTimeout(() => {
      setProcessing(false);
      setFailureMsg(
        'Payment declined by issuing bank (Demo Simulation). No amount was charged — please try again.'
      );
    }, 750);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AquaCore Razorpay Demo Checkout"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#DCE8F3] bg-white text-slate-800 shadow-2xl">
        {/* Deep Navy Razorpay-Style Header */}
        <div className="bg-[#0B192C] px-6 py-5 text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0077B6] font-display text-lg font-extrabold text-white shadow-sm">
                A
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-bold">AquaCore Care</span>
                  <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-amber-300 uppercase">
                    Demo Mode
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  {planName || 'AMS Service'} · {purifierModel}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={processing}
              onClick={onClose}
              aria-label="Close payment modal"
              className="cursor-pointer rounded-lg p-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 flex items-baseline justify-between border-t border-white/10 pt-3">
            <div>
              <span className="block text-[11px] text-slate-400">Payable Total</span>
              <span className="font-display text-2xl font-extrabold text-white">
                {formatINR(amountInr)}
              </span>
            </div>
            <span className="truncate text-[11px] text-slate-400">Order: {order.orderId}</span>
          </div>
        </div>

        {/* Customer Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#F4F9FD] px-6 py-2.5 text-xs text-slate-600">
          <span className="font-semibold text-[#0B192C]">{customerName}</span>
          <span className="truncate">
            {customerPhone} · {customerEmail}
          </span>
        </div>

        {/* Payment Method Tabs */}
        <div className="p-6">
          <div className="mb-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1">
            {PAYMENT_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={processing}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setFailureMsg('');
                  }}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 font-display text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-[#0077B6] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B192C]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* UPI Tab */}
          {activeTab === 'upi' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#0B192C]">
                  UPI ID / VPA
                </label>
                <button
                  type="button"
                  onClick={() => setShowQr((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0077B6] hover:underline"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  {showQr ? 'Enter UPI ID' : 'Show Demo QR'}
                </button>
              </div>

              {showQr ? (
                <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-[#F4F9FD] p-4 text-center">
                  <div className="mb-2 flex h-28 w-28 items-center justify-center rounded-xl border-2 border-[#0B192C] bg-white p-2 text-[#0B192C]">
                    <QrCode className="h-20 w-20" />
                  </div>
                  <p className="text-xs font-semibold text-[#0B192C]">
                    Scan with GPay, PhonePe, or Paytm
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Click Pay below to confirm instant demo settlement
                  </p>
                </div>
              ) : (
                <div>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="success@razorpay"
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#0B192C] focus:border-[#0077B6] focus:ring-3 focus:ring-[#0077B6]/15 focus:outline-none"
                  />
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    Pre-filled with test VPA <code className="font-semibold">success@razorpay</code>
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Card Tab */}
          {activeTab === 'card' && (
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B192C]">
                  Card Number
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#0B192C] focus:border-[#0077B6] focus:ring-3 focus:ring-[#0077B6]/15 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0B192C]">
                    Expiry (MM/YY)
                  </label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#0B192C] focus:border-[#0077B6] focus:ring-3 focus:ring-[#0077B6]/15 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0B192C]">CVV</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#0B192C] focus:border-[#0077B6] focus:ring-3 focus:ring-[#0077B6]/15 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* NetBanking Tab */}
          {activeTab === 'netbanking' && (
            <div>
              <label className="mb-2 block text-xs font-semibold text-[#0B192C]">
                Select Popular Bank
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {NETBANKING_BANKS.map((bank) => {
                  const active = selectedBank === bank;
                  return (
                    <button
                      key={bank}
                      type="button"
                      onClick={() => setSelectedBank(bank)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors ${
                        active
                          ? 'border-[#0077B6] bg-[#E6F3FA] text-[#0077B6]'
                          : 'border-slate-200 bg-white text-[#0B192C] hover:bg-slate-50'
                      }`}
                    >
                      <span>{bank} Bank</span>
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          active ? 'bg-[#0077B6]' : 'bg-slate-200'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {failureMsg && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{failureMsg}</span>
            </div>
          )}

          {/* Pay CTA */}
          <button
            type="button"
            disabled={processing}
            onClick={handlePay}
            className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0077B6] font-display text-sm font-bold text-white shadow-lg shadow-[#0077B6]/25 transition-colors hover:bg-[#005F92] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Pay {formatINR(amountInr)}
              </>
            )}
          </button>

          <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0077B6]" />
              Secured by Razorpay (Demo)
            </span>
            <button
              type="button"
              disabled={processing}
              onClick={handleSimulateFailure}
              className="cursor-pointer font-semibold text-slate-500 underline underline-offset-2 hover:text-red-600 disabled:opacity-40"
            >
              Simulate Failed Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
