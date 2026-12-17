import { MapPin, Star } from 'lucide-react';
import { CERTIFICATIONS, TESTIMONIALS } from '../data/mockData';

export default function Testimonials() {
  return (
    <section id="testimonials" className="bg-[#07111F] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-5 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="mb-3 inline-block rounded-full border border-[#00B4D8]/30 bg-[#00B4D8]/10 px-3.5 py-1 text-xs font-bold tracking-wider text-[#00B4D8] uppercase">
              Verified Field Feedback
            </span>
            <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              Real Households, Measurable Water Quality
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              How families and apartment kitchens deal with hard borewell water, tanker TDS swings,
              and monsoon silt using AquaCore purifiers and AMS care.
            </p>
          </div>
          <div className="text-xs font-semibold text-slate-400 sm:text-sm">
            4.9 / 5 average rating across 2,400+ completed AMS visits
          </div>
        </div>

        {/* 3 Customer Review Cards */}
        <div className="mb-11 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((review) => (
            <article
              key={review.id}
              className="flex flex-col rounded-[22px] border border-white/10 bg-[#0E1E33] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#00B4D8]/45 hover:shadow-[0_20px_48px_rgba(0,0,0,0.4)]"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <div
                  className="flex items-center gap-1 text-amber-400"
                  aria-label={`Rated ${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: review.rating }).map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="rounded-md border border-[#00B4D8]/25 bg-[#00B4D8]/10 px-2.5 py-1 text-[11px] font-semibold text-[#00B4D8]">
                  {review.issueSolved}
                </span>
              </div>

              <blockquote className="mb-6 flex-1 text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                “{review.quote}”
              </blockquote>

              <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0077B6]/30 font-display text-xs font-bold text-[#00B4D8]">
                    {review.initials}
                  </span>
                  <div>
                    <div className="font-display text-sm font-bold text-white">{review.name}</div>
                    <div className="text-xs text-slate-400">{review.meta}</div>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-[#00B4D8]" />
                  <span>{review.city}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Certifications Strip */}
        <div
          aria-label="Quality and Safety Certifications"
          className="flex flex-wrap items-center justify-between gap-6 rounded-[22px] border border-white/10 bg-[#0E1E33] px-6 py-5 sm:px-8"
        >
          <div className="font-display text-sm font-bold text-white sm:text-base">
            Tested &amp; Certified Quality Standards
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:gap-9">
            {CERTIFICATIONS.map((cert) => (
              <div key={cert.code} className="flex items-center gap-3">
                <span className="flex h-11 min-w-12 items-center justify-center rounded-xl border border-[#00B4D8]/35 bg-[#07111F] px-2.5 font-display text-[11px] font-extrabold tracking-wider text-[#00B4D8]">
                  {cert.code}
                </span>
                <div>
                  <strong className="block font-display text-sm font-bold text-white">
                    {cert.title}
                  </strong>
                  <span className="block text-xs text-slate-400">{cert.subtitle}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
