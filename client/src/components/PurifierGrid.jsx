import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Cpu,
  Flame,
  Layers,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { FALLBACK_PURIFIERS } from '../data/mockData';
import { formatINR } from '../utils/formatCurrency';
import { resolvePurifierImage } from '../utils/purifierImage';

const MODEL_ICON = {
  Compact: Layers,
  'Pro IoT': Cpu,
  Elite: Flame,
};

const FALLBACK_IMAGES = {
  compact: '/assets/purifier-compact.png',
  'pro iot': '/assets/purifier-elite.png',
  'elite hot & cold': '/assets/purifier-pro-iot.png',
};

export default function PurifierGrid({ selectedModel, onSelectModel, onPurifiersLoaded }) {
  const [purifiers, setPurifiers] = useState(FALLBACK_PURIFIERS);
  const [loading, setLoading] = useState(true);
  const [syncState, setSyncState] = useState('syncing');
  const [useFallbackImage, setUseFallbackImage] = useState({});
  const [failedImages, setFailedImages] = useState({});

  const fetchPurifiers = useCallback(async () => {
    setLoading(true);
    setSyncState('syncing');
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 3500);

    try {
      const response = await fetch('/api/purifiers', { signal: controller.signal });
      const payload = await response.json();
      if (!response.ok || !Array.isArray(payload.data)) {
        throw new Error(payload.error || 'Live catalog unavailable');
      }

      if (payload.data.length === 0) {
        setPurifiers(FALLBACK_PURIFIERS);
        setSyncState('empty-fallback');
        onPurifiersLoaded?.(FALLBACK_PURIFIERS);
      } else {
        setPurifiers(payload.data);
        setSyncState('live');
        onPurifiersLoaded?.(payload.data);
      }
    } catch {
      setPurifiers(FALLBACK_PURIFIERS);
      setSyncState('offline');
      onPurifiersLoaded?.(FALLBACK_PURIFIERS);
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  }, [onPurifiersLoaded]);

  useEffect(() => {
    fetchPurifiers();
  }, [fetchPurifiers]);

  const handleImageError = (key, currentSrc, fallbackSrc) => {
    if (fallbackSrc && currentSrc !== fallbackSrc && !useFallbackImage[key]) {
      setUseFallbackImage((prev) => ({ ...prev, [key]: true }));
      return;
    }
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <section id="purifiers" className="bg-[#07111F] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Asymmetric Editorial Header */}
        <div className="mb-12 flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="mb-3 inline-block rounded-full border border-[#00B4D8]/30 bg-[#00B4D8]/10 px-3.5 py-1 text-xs font-bold tracking-wider text-[#00B4D8] uppercase">
              Hardware Lineup &amp; Specs
            </span>
            <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              Purifiers Built Around Real Water Conditions
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Compare input TDS tolerance, membrane recovery, tank material, and footprint before
              selecting a system for your kitchen or office pantry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {loading ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-300">
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#00B4D8]" />
                Syncing live catalog…
              </span>
            ) : syncState === 'offline' ? (
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs text-slate-300">
                <WifiOff className="h-3.5 w-3.5 text-slate-400" />
                <span>Offline preview specs</span>
                <button
                  type="button"
                  onClick={fetchPurifiers}
                  className="cursor-pointer font-semibold text-[#00B4D8] underline underline-offset-2 hover:text-sky-300"
                >
                  Retry
                </button>
              </div>
            ) : syncState === 'empty-fallback' ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-300">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00B4D8]" />
                Default Showcase · Add items in Admin
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#00B4D8]/30 bg-[#00B4D8]/10 px-3.5 py-1.5 text-xs font-semibold text-[#00B4D8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00B4D8]" />
                Live Catalog Connected
              </span>
            )}
          </div>
        </div>

        {/* Purifier Product Grid */}
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-3">
          {purifiers.map((purifier) => {
            const key = purifier._id || purifier.slug || purifier.name;
            const isSelected = selectedModel === purifier.name;
            const CategoryIcon = MODEL_ICON[purifier.category] || Cpu;
            const fallbackImg = FALLBACK_IMAGES[purifier.name?.toLowerCase()?.trim()] || '';
            const primaryImg = resolvePurifierImage(purifier);
            const imgSrc = useFallbackImage[key] ? fallbackImg : primaryImg || fallbackImg;
            const hasValidImage = Boolean(imgSrc) && !failedImages[key];

            const specRows = [
              { label: 'Filtration', value: purifier.filtrationStages },
              { label: 'TDS Range', value: purifier.tdsRange || '200 – 2,000 ppm' },
              { label: 'Recovery Rate', value: purifier.recoveryRate || '55% Recovery' },
              { label: 'Membrane', value: purifier.membraneType || '75 GPD TFC RO' },
              {
                label: 'Tank & Power',
                value: `${purifier.tankCapacity} · ${purifier.powerRating || '45W'}`,
              },
              {
                label: 'Size & Warranty',
                value: `${purifier.dimensions || '320×230×460 mm'} · ${
                  purifier.warranty || '1-Yr Unit'
                }`,
              },
            ];

            return (
              <article
                key={key}
                className={`group flex flex-col overflow-hidden rounded-[22px] border bg-[#0E1E33] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_24px_54px_rgba(0,0,0,0.45)] ${
                  isSelected
                    ? 'border-[#00B4D8] ring-2 ring-[#00B4D8]/35'
                    : purifier.isBestSeller
                    ? 'border-[#00B4D8]/45'
                    : 'border-white/10 hover:border-white/25'
                }`}
              >
                {/* Edge-to-Edge Product Image Media Area */}
                <div className="relative h-56 w-full overflow-hidden bg-[#0B192C]">
                  {hasValidImage ? (
                    <img
                      src={imgSrc}
                      alt={purifier.name}
                      onError={() => handleImageError(key, imgSrc, fallbackImg)}
                      className="h-full w-full scale-[1.22] object-cover object-center transition-transform duration-300 group-hover:scale-[1.26]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#0B192C]">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#00B4D8]/30 bg-[#0E1E33] text-[#00B4D8] shadow-xs">
                        <CategoryIcon className="h-8 w-8" />
                      </div>
                    </div>
                  )}

                  {/* Floating Top-Left Badge */}
                  <span
                    className={`absolute top-3 left-3 z-10 rounded-full border px-3 py-1 text-[11px] font-bold tracking-wide uppercase shadow-sm ${
                      purifier.isBestSeller
                        ? 'border-[#0077B6] bg-[#0077B6] text-white'
                        : purifier.category === 'Elite'
                        ? 'border-[#0B192C] bg-[#0B192C] text-white'
                        : 'border-slate-200 bg-white/95 text-[#0B192C] backdrop-blur-xs'
                    }`}
                  >
                    {purifier.isBestSeller ? 'Most Chosen' : purifier.category}
                  </span>
                </div>

                {/* Model Title, Price & Engineering Specs */}
                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-3 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display text-2xl font-extrabold text-white">
                        {purifier.name}
                      </h3>
                      <span className="mt-0.5 block text-xs font-semibold text-[#00B4D8]">
                        Free Standard Installation Included
                      </span>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="font-display text-3xl leading-none font-extrabold text-white">
                        {formatINR(purifier.price)}
                      </span>
                    </div>
                  </div>

                  <p className="mb-5 text-sm leading-relaxed text-slate-300">
                    {purifier.description}
                  </p>

                  {/* Feature Pills */}
                  {Array.isArray(purifier.features) && purifier.features.length > 0 && (
                    <div className="mb-5 flex flex-wrap gap-2">
                      {purifier.features.map((feat) => (
                        <span
                          key={feat}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-slate-200"
                        >
                          <Check className="h-3 w-3 text-[#00B4D8]" />
                          {feat}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Spec Sheet Table */}
                  <dl className="mt-auto mb-6 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#081322] px-4 py-1 text-xs sm:text-[13px]">
                    {specRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-baseline justify-between gap-3 py-2.5"
                      >
                        <dt className="shrink-0 font-medium text-slate-400">{row.label}</dt>
                        <dd className="text-right font-semibold text-slate-100">{row.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <button
                    type="button"
                    onClick={() => onSelectModel(purifier.name)}
                    className={`inline-flex w-full cursor-pointer items-center justify-center rounded-[10px] px-4 py-3 font-display text-sm font-semibold transition-all duration-150 active:scale-[0.98] ${
                      purifier.isBestSeller || isSelected
                        ? 'bg-[#0077B6] text-white shadow-lg shadow-[#0077B6]/30 hover:-translate-y-0.5 hover:bg-[#0096C7]'
                        : 'border border-white/25 bg-white/5 text-white backdrop-blur-sm hover:-translate-y-0.5 hover:border-[#00B4D8] hover:bg-white/10'
                    }`}
                  >
                    {isSelected ? 'Selected — Jump to Booking' : 'Select Model'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
