import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

export default function Hero({ settings }) {
  const videoRef = useRef(null);
  const [hasVideo, setHasVideo] = useState(false);

  const eyebrow = settings?.heroEyebrow || 'High-Recovery RO Purifiers & Scheduled AMS Care';
  const headline = settings?.heroHeadline || 'Pure Water, Smarter Living';
  const subheadline =
    settings?.heroSubheadline ||
    'Smart multi-stage RO purifiers built for high-TDS water—paired with automated 24-hour Annual Maintenance Service.';

  // Highlight the final two words ("Smarter Living") in luminous Ocean Cyan (#00B4D8)
  const words = headline.trim().split(/\s+/);
  const splitIndex = words.length > 2 ? words.length - 2 : words.length;
  const leadText = words.slice(0, splitIndex).join(' ');
  const accentText = words.slice(splitIndex).join(' ');

  // Detect /assets/hero-bg.mp4 cleanly (avoids SPA HTML fallback decoding) and slow to 0.5x
  useEffect(() => {
    let active = true;
    fetch('/assets/hero-bg.mp4', { method: 'HEAD' })
      .then((res) => {
        const type = res.headers.get('content-type') || '';
        if (active && res.ok && type.startsWith('video/')) {
          setHasVideo(true);
        }
      })
      .catch(() => {
        // Stay on /assets/hero-bg.gif fallback
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (hasVideo && videoRef.current) {
      videoRef.current.playbackRate = 0.5;
    }
  }, [hasVideo]);

  return (
    <section
      id="top"
      className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden border-b border-white/10 bg-[#07111F]"
    >
      {/* Animated Background Layer: slow-drift GIF fallback + 0.5x slow-motion MP4 when present */}
      <div
        aria-hidden="true"
        className="animate-hero-drift pointer-events-none absolute inset-0 bg-cover bg-right bg-no-repeat md:bg-center"
        style={{ backgroundImage: "url('/assets/hero-bg.gif')" }}
      />

      {hasVideo && (
        <video
          ref={videoRef}
          src="/assets/hero-bg.mp4"
          poster="/assets/hero-bg.gif"
          autoPlay
          loop
          muted
          playsInline
          onLoadedMetadata={() => {
            if (videoRef.current) videoRef.current.playbackRate = 0.5;
          }}
          onError={() => setHasVideo(false)}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right md:object-center"
        />
      )}

      {/* Sleek Dark Navy Left-to-Right Gradient Overlay for crisp text readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#0B192C]/50 md:bg-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B192C]/95 via-[#0B192C]/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#07111F] to-transparent"
      />

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-5 pt-16 pb-12 sm:px-6 lg:px-8">
        <div className="flex w-full flex-col justify-between gap-10 lg:flex-row lg:items-end">
          {/* Left Typography & CTAs */}
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#00B4D8] backdrop-blur-md sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-[#00B4D8] ring-4 ring-[#00B4D8]/20" />
              {eyebrow}
            </div>

            <h1 className="font-display text-4xl leading-tight font-extrabold tracking-tight text-white md:text-6xl">
              {leadText}
              {accentText ? (
                <>
                  {' '}
                  <span className="text-[#00B4D8]">{accentText}</span>
                </>
              ) : null}
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-200 sm:text-lg">
              {subheadline}
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <a
                href="#purifiers"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#0077B6] px-6 py-3.5 font-display text-sm font-semibold text-white shadow-lg shadow-[#0077B6]/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0096C7] active:translate-y-0 sm:text-base"
              >
                Explore Purifiers
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>

              <a
                href="#ams-plans"
                className="inline-flex items-center justify-center rounded-xl border border-white/30 px-6 py-3.5 font-display text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10 active:translate-y-0 sm:text-base"
              >
                View AMS Plans
              </a>
            </div>
          </div>

          {/* Floating Status Glass Card (positioned near purifier on desktop) */}
          <div className="hidden lg:block lg:pb-4 lg:pr-[24%]">
            <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white shadow-[0_16px_40px_rgba(0,0,0,0.35)] backdrop-blur-md">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                <span>Live Output: 42 ppm</span>
              </div>
              <div className="mt-1 pl-4 text-xs font-medium text-slate-200">
                Filter Health: <span className="font-bold text-[#00B4D8]">96%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Hairline Trust Strip */}
      <div className="relative z-10 border-t border-white/15 bg-[#06101D]/60 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 text-xs font-semibold tracking-wide text-slate-200 sm:px-6 sm:text-sm lg:px-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00B4D8]" />
              99.9% Pure RO+UV
            </span>
            <span className="hidden text-white/30 sm:inline">·</span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00B4D8]" />
              60% Water Recovery
            </span>
            <span className="hidden text-white/30 sm:inline">·</span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00B4D8]" />
              2-Hour Urgent SLA
            </span>
          </div>

          <span className="text-xs font-medium text-slate-400">
            ISO 9001 · WQA · NSF Certified Care
          </span>
        </div>
      </div>
    </section>
  );
}
