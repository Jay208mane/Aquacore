import { Link } from 'react-router-dom';

export default function Footer({ settings }) {
  const year = new Date().getFullYear();
  const helpline = settings?.helplineNumber || '1800-419-7873';
  const supportHours = settings?.supportHours || 'Mon – Sun · 8:00 AM – 9:00 PM';
  const contactEmail = settings?.contactEmail || 'care@aquacore.example';
  const coverage = settings?.serviceCoverage || 'Serving 45+ metro zones · Same-day leak dispatch';

  return (
    <footer id="support" className="border-t border-white/10 bg-[#040B14] pt-14 pb-8 text-slate-300 sm:pt-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-11 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.85fr_0.85fr_1.1fr]">
          {/* Brand Summary */}
          <div>
            <a href="#top" className="inline-flex items-center gap-3" aria-label="AquaCore Home">
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#0096C7] to-[#0077B6] shadow-[0_4px_14px_rgba(0,150,199,0.35)]">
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
                <span className="font-display text-lg font-extrabold text-white">AquaCore</span>
                <span className="text-[11px] font-semibold text-[#00B4D8]">
                  Purifiers &amp; Care
                </span>
              </span>
            </a>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              Smart multi-stage water purification systems and dependable Annual Maintenance Service
              designed for healthier, worry-free hydration at home.
            </p>
            <p className="mt-3 text-xs font-medium text-[#00B4D8]/90">{coverage}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 font-display text-sm font-bold text-white">Quick Links</h3>
            <ul className="grid gap-2.5 text-sm">
              <li>
                <a href="#purifiers" className="transition-colors hover:text-[#00B4D8]">
                  Purifiers
                </a>
              </li>
              <li>
                <a href="#ams-plans" className="transition-colors hover:text-[#00B4D8]">
                  AMS Plans
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="transition-colors hover:text-[#00B4D8]">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#booking" className="transition-colors hover:text-[#00B4D8]">
                  Book AMS Service
                </a>
              </li>
              <li>
                <a href="#testimonials" className="transition-colors hover:text-[#00B4D8]">
                  Customer Reviews
                </a>
              </li>
            </ul>
          </div>

          {/* Models & Coverage */}
          <div>
            <h3 className="mb-4 font-display text-sm font-bold text-white">Models &amp; Care</h3>
            <ul className="grid gap-2.5 text-sm">
              <li>
                <a href="#purifiers" className="transition-colors hover:text-[#00B4D8]">
                  AquaCore Compact
                </a>
              </li>
              <li>
                <a href="#purifiers" className="transition-colors hover:text-[#00B4D8]">
                  AquaCore Pro IoT
                </a>
              </li>
              <li>
                <a href="#purifiers" className="transition-colors hover:text-[#00B4D8]">
                  Elite Hot &amp; Cold
                </a>
              </li>
              <li>
                <a href="#ams-plans" className="transition-colors hover:text-[#00B4D8]">
                  Pro Shield AMC
                </a>
              </li>
              <li>
                <Link to="/admin" className="text-[#00B4D8] transition-colors hover:text-sky-300">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Helpline */}
          <div>
            <h3 className="mb-4 font-display text-sm font-bold text-white">
              24/7 Support Helpline
            </h3>
            <div className="grid gap-1 rounded-2xl border border-white/10 bg-[#0B192C] p-4">
              <span className="text-[11px] font-bold tracking-wider text-[#00B4D8] uppercase">
                Toll-Free Service Desk
              </span>
              <a
                href={`tel:${helpline.replace(/[^+\d]/g, '')}`}
                className="font-display text-xl font-extrabold text-white transition-colors hover:text-[#00B4D8]"
              >
                {helpline}
              </a>
              <span className="text-xs text-slate-400">{supportHours}</span>
              <a
                href={`mailto:${contactEmail}`}
                className="mt-1.5 text-xs text-slate-200 underline underline-offset-4 hover:text-white"
              >
                {contactEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 text-xs text-slate-500 sm:text-sm">
          <p>&copy; {year} AquaCore Water Technologies. All rights reserved.</p>
          <div className="flex flex-wrap gap-5">
            <a href="#booking" className="hover:text-white">
              Service Terms
            </a>
            <a href="#support" className="hover:text-white">
              Privacy Policy
            </a>
            <Link to="/admin" className="hover:text-white">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
