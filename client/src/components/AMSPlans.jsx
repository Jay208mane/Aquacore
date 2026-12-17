import { useCallback, useEffect, useState } from 'react';
import { Check, RefreshCw, WifiOff } from 'lucide-react';
import { FALLBACK_AMS_PLANS } from '../data/mockData';
import { formatINR } from '../utils/formatCurrency';

export default function AMSPlans({ selectedPlan, onSelectPlan, onPlansLoaded }) {
  const [plans, setPlans] = useState(FALLBACK_AMS_PLANS);
  const [loading, setLoading] = useState(true);
  const [syncState, setSyncState] = useState('syncing');
  const [billingYears, setBillingYears] = useState(1);

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    setSyncState('syncing');
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 3500);

    try {
      const response = await fetch('/api/ams-plans', { signal: controller.signal });
      const payload = await response.json();
      if (!response.ok || !Array.isArray(payload.data)) {
        throw new Error(payload.error || 'AMS plans unavailable');
      }

      if (payload.data.length === 0) {
        setPlans(FALLBACK_AMS_PLANS);
        setSyncState('empty-fallback');
        onPlansLoaded?.(FALLBACK_AMS_PLANS);
      } else {
        setPlans(payload.data);
        setSyncState('live');
        onPlansLoaded?.(payload.data);
      }
    } catch {
      setPlans(FALLBACK_AMS_PLANS);
      setSyncState('offline');
      onPlansLoaded?.(FALLBACK_AMS_PLANS);
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  }, [onPlansLoaded]);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const computePrice = (annualPrice) => {
    if (billingYears === 2) {
      return Math.round(annualPrice * 2 * 0.88);
    }
    return annualPrice;
  };

  return (
    <section id="ams-plans" className="bg-[#07111F] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="mb-3 inline-block rounded-full border border-[#00B4D8]/30 bg-[#00B4D8]/10 px-3.5 py-1 text-xs font-bold tracking-wider text-[#00B4D8] uppercase">
              Annual Maintenance Service (AMS / AMC)
            </span>
            <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              Clear Filter &amp; Membrane Coverage—Zero Surprise Bills
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Covers AquaCore units as well as Kent, Pureit, AO Smith, and LG RO purifiers. Pick a
              coverage tier matching your raw water TDS.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Multi-Year Plan Toggle */}
            <div
              role="group"
              aria-label="Select AMS contract duration"
              className="inline-flex items-center rounded-xl border border-white/15 bg-[#0E1E33] p-1"
            >
              <button
                type="button"
                onClick={() => setBillingYears(1)}
                className={`cursor-pointer rounded-lg px-3.5 py-2 font-display text-xs font-semibold transition-all ${
                  billingYears === 1
                    ? 'bg-white text-[#0B192C] shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                1-Year Plan
              </button>
              <button
                type="button"
                onClick={() => setBillingYears(2)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 font-display text-xs font-semibold transition-all ${
                  billingYears === 2
                    ? 'bg-[#0077B6] text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                2-Year Plan
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    billingYears === 2
                      ? 'bg-white/20 text-white'
                      : 'bg-[#00B4D8]/20 text-[#00B4D8]'
                  }`}
                >
                  -12%
                </span>
              </button>
            </div>

            {loading ? (
              <RefreshCw className="h-4 w-4 animate-spin text-[#00B4D8]" />
            ) : syncState === 'offline' ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
                <WifiOff className="h-3.5 w-3.5 text-slate-400" />
                <span>Offline rates</span>
                <button
                  type="button"
                  onClick={fetchPlans}
                  className="cursor-pointer font-semibold text-[#00B4D8] underline underline-offset-2 hover:text-sky-300"
                >
                  Retry
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* 3-Column Pricing Table */}
        <div className="grid grid-cols-1 items-stretch gap-7 lg:grid-cols-3">
          {plans.map((plan) => {
            const isSelected = selectedPlan === `${plan.name} (${billingYears}-Yr)`;
            const displayedPrice = computePrice(plan.pricePerYear);
            const comparisonRows = [
              { label: 'Annual Visits', value: plan.annualVisits },
              { label: 'Filter & Membrane Replacements', value: plan.filterReplacements },
              { label: 'Electrical & Parts Coverage', value: plan.partsCoverage },
              { label: 'Response Time SLA', value: plan.responseTime },
            ];

            return (
              <article
                key={plan._id || plan.name}
                className={`relative flex flex-col rounded-[22px] p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_24px_54px_rgba(0,0,0,0.45)] ${
                  plan.isPopular
                    ? 'mt-3 border-2 border-[#00B4D8] bg-gradient-to-b from-[#132C4A] to-[#0E1E33] shadow-[0_20px_50px_rgba(0,180,216,0.16)] lg:mt-0 lg:-translate-y-1.5 lg:hover:-translate-y-2.5'
                    : isSelected
                    ? 'border-2 border-[#00B4D8] bg-[#0E1E33]'
                    : 'border border-white/10 bg-[#0E1E33]'
                }`}
              >
                {plan.isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#00B4D8] px-4 py-1 font-display text-xs font-extrabold tracking-wider text-[#07111F] uppercase shadow-[0_6px_18px_rgba(0,180,216,0.38)] whitespace-nowrap">
                    Most Popular
                  </div>
                )}

                <div className="mb-6 border-b border-white/10 pb-5">
                  <h3 className="font-display text-xl font-extrabold text-white">{plan.name}</h3>
                  <p className="mt-1.5 min-h-[2.75rem] text-sm leading-relaxed text-slate-300">
                    {plan.tagline}
                  </p>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="font-display text-4xl leading-none font-extrabold text-white">
                      {formatINR(displayedPrice)}
                    </span>
                    <span className="text-sm font-medium text-slate-400">
                      / {billingYears === 2 ? '2 years' : 'year'}
                    </span>
                  </div>
                </div>

                {/* Comparison Matrix */}
                <ul className="mb-6 grid flex-1 gap-4">
                  {comparisonRows.map((row) => (
                    <li key={row.label} className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          plan.isPopular
                            ? 'bg-[#00B4D8] text-[#07111F]'
                            : 'bg-[#00B4D8]/15 text-[#00B4D8]'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[2.75]" />
                      </span>
                      <div>
                        <span className="block text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                          {row.label}
                        </span>
                        <span className="block text-sm font-semibold text-slate-100">
                          {row.value}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Extra Practical Inclusions */}
                {Array.isArray(plan.features) && plan.features.length > 0 && (
                  <div className="mb-6 rounded-xl border border-white/10 bg-[#081322] px-3.5 py-3 text-xs text-slate-300">
                    <ul className="space-y-1.5">
                      {plan.features.map((extra) => (
                        <li key={extra} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#00B4D8]" />
                          <span>{extra}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onSelectPlan({
                      label: `${plan.name} (${billingYears}-Yr)`,
                      name: plan.name,
                      price: displayedPrice,
                      years: billingYears,
                    })
                  }
                  className={`inline-flex w-full cursor-pointer items-center justify-center rounded-[10px] px-4 py-3 font-display text-sm font-semibold transition-all duration-150 active:scale-[0.98] ${
                    plan.isPopular || isSelected
                      ? 'bg-[#0077B6] text-white shadow-lg shadow-[#0077B6]/30 hover:-translate-y-0.5 hover:bg-[#0096C7]'
                      : 'border border-white/25 bg-white/5 text-white backdrop-blur-sm hover:-translate-y-0.5 hover:border-[#00B4D8] hover:bg-white/10'
                  }`}
                >
                  {isSelected ? `Selected: ${plan.name}` : `Choose ${plan.name}`}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
