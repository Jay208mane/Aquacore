import { Fragment } from 'react';
import { ArrowRight, Droplets, Layers, Shield, Sparkles, Sun } from 'lucide-react';
import { FILTRATION_STEPS } from '../data/mockData';

const STAGE_ICONS = {
  layers: Layers,
  sparkles: Sparkles,
  shield: Shield,
  sun: Sun,
  droplets: Droplets,
};

export default function FiltrationSteps() {
  return (
    <section id="how-it-works" className="border-y border-white/10 bg-[#0B192C] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <span className="mb-3 inline-block rounded-full border border-[#00B4D8]/30 bg-[#00B4D8]/10 px-3.5 py-1 text-xs font-bold tracking-wider text-[#00B4D8] uppercase">
            5-Stage Filtration Architecture
          </span>
          <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
            How Multi-Stage Filtration Works
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-300">
            Calibrated micron-by-micron barriers that protect your RO membrane from silt and
            chlorine while buffering post-RO water with balanced minerals.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-stretch lg:gap-2">
          {FILTRATION_STEPS.map((item, idx) => {
            const Icon = STAGE_ICONS[item.icon] || Droplets;
            const isLast = idx === FILTRATION_STEPS.length - 1;

            return (
              <Fragment key={item.step}>
                <li className="flex flex-col rounded-2xl border border-white/10 bg-[#10223A] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#00B4D8]/60 hover:shadow-[0_16px_36px_rgba(0,0,0,0.35)]">
                  <div className="mb-3.5 flex items-center justify-between">
                    <span className="rounded-full bg-[#00B4D8]/15 px-2.5 py-1 font-display text-xs font-extrabold text-[#00B4D8]">
                      {item.step}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#07111F] text-[#00B4D8]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                  <span className="mt-0.5 text-[11px] font-bold tracking-wide text-[#00B4D8] uppercase">
                    {item.spec}
                  </span>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {item.description}
                  </p>
                </li>

                {!isLast && (
                  <li
                    aria-hidden="true"
                    className="hidden items-center justify-center text-[#00B4D8]/75 lg:flex"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </li>
                )}
              </Fragment>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
