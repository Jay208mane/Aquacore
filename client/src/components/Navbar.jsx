import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/mockData';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-md transition-all duration-200 ${
        isScrolled
          ? 'border-white/10 bg-[#07111F]/95 shadow-[0_12px_32px_rgba(0,0,0,0.45)]'
          : 'border-white/10 bg-[#07111F]/80'
      }`}
    >
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a href="#top" className="flex shrink-0 items-center gap-3" aria-label="AquaCore Home">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#0096C7] to-[#0077B6] shadow-[0_4px_14px_rgba(0,150,199,0.4)]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
              <path
                d="M12 3.5C12 3.5 6.5 9.7 6.5 13.7C6.5 16.8 9 19.3 12 19.3C15 19.3 17.5 16.8 17.5 13.7C17.5 9.7 12 3.5 12 3.5Z"
                fill="#FFFFFF"
              />
              <path
                d="M9.8 14.1C9.8 15.4 10.8 16.4 12.1 16.4"
                stroke="#0077B6"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              AquaCore
            </span>
            <span className="text-[11px] font-semibold text-[#00B4D8]">
              Purifiers &amp; Care
            </span>
          </span>
        </a>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 text-[15px] font-medium text-slate-200 transition-colors hover:text-[#00B4D8] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:bg-[#00B4D8] after:transition-transform hover:after:scale-x-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <a
            href="#booking"
            className="hidden rounded-[10px] bg-[#0077B6] px-4 py-2.5 font-display text-sm font-semibold text-white shadow-md shadow-[#0077B6]/30 transition-all hover:-translate-y-0.5 hover:bg-[#0096C7] md:inline-flex"
          >
            Book AMS Service
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-white/20 bg-white/5 text-white transition-colors hover:border-[#00B4D8] hover:bg-white/10 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B192C] px-5 pb-5 pt-3 shadow-2xl md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-2 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-[#00B4D8]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#booking"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex w-full items-center justify-center rounded-[10px] bg-[#0077B6] px-4 py-3 font-display text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0096C7]"
            >
              Book AMS Service
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
