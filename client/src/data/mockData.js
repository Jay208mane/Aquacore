export const NAV_LINKS = [
  { label: 'Purifiers', href: '#purifiers' },
  { label: 'AMS Plans', href: '#ams-plans' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Support', href: '#support' },
];

export const FALLBACK_SITE_SETTINGS = {
  heroEyebrow: 'High-Recovery RO Purifiers & Scheduled AMS Care',
  heroHeadline: 'Pure Water, Smarter Living',
  heroSubheadline:
    'Engineered for borewell, tanker, and high-TDS municipal lines up to 2,000 ppm—with 60% water recovery and doorstep Annual Maintenance Service that keeps output under 60 ppm year-round.',
  helplineNumber: '1800-419-7873',
  supportHours: 'Mon – Sun · 8:00 AM – 9:00 PM',
  contactEmail: 'care@aquacore.example',
  serviceCoverage: 'Serving 45+ metro zones · Same-day leak dispatch',
};

export const HERO_TRUST_BADGES = [
  { id: 'pure', label: '99.9% Pure', icon: 'droplet' },
  { id: 'install', label: 'Free Installation', icon: 'wrench' },
  { id: 'service', label: '24-Hour Service', icon: 'clock' },
];

// Grounded fallback data used seamlessly when the Express API is temporarily offline
export const FALLBACK_PURIFIERS = [
  {
    _id: 'fallback-compact',
    name: 'Compact',
    slug: 'compact',
    category: 'Compact',
    description:
      'Wall-mountable or countertop chassis sized for apartment kitchens and 2–3 person households.',
    filtrationStages: '6-Stage RO + UV + UF',
    tankCapacity: '7L Food-Grade ABS',
    tdsRange: '150 – 1,500 ppm',
    recoveryRate: '50% Recovery Valve',
    membraneType: '80 GPD TFC Spiral RO',
    powerRating: '36W (24V DC Pump)',
    dimensions: '310 × 215 × 440 mm',
    warranty: '1-Yr Unit + 3-Yr Tank',
    price: 12999,
    features: ['Wall / Countertop', 'Zero-Splash Faucet', 'Auto Tank Cutoff'],
    imageUrl: '/assets/purifier-compact.png',
    isBestSeller: false,
  },
  {
    _id: 'fallback-pro-iot',
    name: 'Pro IoT',
    slug: 'pro-iot',
    category: 'Pro IoT',
    description:
      'High-recovery system built for mixed borewell and tanker supply with inline TDS & filter telemetry.',
    filtrationStages: '7-Stage RO + UV + Copper Mineralizer',
    tankCapacity: '10L SS-304 Stainless',
    tdsRange: '200 – 2,000 ppm',
    recoveryRate: '60% High-Recovery',
    membraneType: 'Filmtec™ 75 GPD RO',
    powerRating: '48W (Low-Noise Booster)',
    dimensions: '335 × 245 × 485 mm',
    warranty: '2-Yr Comprehensive',
    price: 19999,
    features: ['Live TDS Readout', 'SS-304 Tank', 'Auto AMS Alerts'],
    imageUrl: '/assets/purifier-elite.png',
    isBestSeller: true,
  },
  {
    _id: 'fallback-elite',
    name: 'Elite Hot & Cold',
    slug: 'elite-hot-cold',
    category: 'Elite',
    description:
      'Dual-temperature dispenser delivering 6°C chilled, ambient, or 92°C brew-ready water on demand.',
    filtrationStages: '8-Stage RO + UV + Alkaline + Cu',
    tankCapacity: '12L Dual-Temp Tank',
    tdsRange: '200 – 2,500 ppm',
    recoveryRate: '62% Dual-Pass RO',
    membraneType: 'Filmtec™ 100 GPD RO',
    powerRating: '48W RO / 580W Heat',
    dimensions: '360 × 280 × 520 mm',
    warranty: '2-Yr Unit + Heater Core',
    price: 29999,
    features: ['6°C / 92°C Dual Tap', 'Child-Safe Hot Lock', 'Alkaline pH 7.5'],
    imageUrl: '/assets/purifier-pro-iot.png',
    isBestSeller: false,
  },
];

export const FALLBACK_AMS_PLANS = [
  {
    _id: 'fallback-essential',
    name: 'Essential Care',
    tagline:
      'Preventive filter hygiene and TDS calibration for steady municipal water lines.',
    pricePerYear: 2499,
    annualVisits: '2 Scheduled Visits / yr (Every 6 Mo)',
    filterReplacements: '2× Sediment & Carbon Pre-Filters',
    partsCoverage: 'Labor Free · Spares 15% Off MRP',
    responseTime: '24–48h Standard Visit SLA',
    features: [
      'Input vs. output digital TDS & pH log',
      'Storage tank food-grade sanitization',
      'Membrane pressure & reject flow check',
    ],
    isPopular: false,
  },
  {
    _id: 'fallback-pro-shield',
    name: 'Pro Shield',
    tagline:
      'Full cartridge, RO membrane, and pump protection for borewell and high-TDS supply.',
    pricePerYear: 4499,
    annualVisits: '3 Scheduled + 2 Breakdown Visits',
    filterReplacements: 'All Filters + 1 RO Membrane / yr',
    partsCoverage: 'Booster Pump, SMPS & Valves Included',
    responseTime: 'Same-Day Leaks · 24h Scheduled SLA',
    features: [
      'Zero callout, labor, or inspection fees',
      'Sealed OEM cartridges opened on-site',
      'Priority technician dispatch slot',
    ],
    isPopular: true,
  },
  {
    _id: 'fallback-premium',
    name: 'Premium Ultimate',
    tagline:
      'End-to-end coverage for high-usage families, offices, and dual-temp dispensers.',
    pricePerYear: 6999,
    annualVisits: '4 Quarterly + Unlimited Urgent Visits',
    filterReplacements: 'Unlimited Filters, RO Membrane & UV Lamp',
    partsCoverage: '100% PCB, Pump, SMPS, Heater & Tank',
    responseTime: '6-Hour Express Priority Dispatch',
    features: [
      'Complete electrical & mechanical coverage',
      '1 free kitchen relocation / re-install per yr',
      'Direct priority support line',
    ],
    isPopular: false,
  },
];

export const FILTRATION_STEPS = [
  {
    step: '01',
    title: 'Sediment',
    spec: '5 µm Spun PP',
    description: 'Stops sand, pipe rust, and suspended mud before hitting the booster pump.',
    icon: 'layers',
  },
  {
    step: '02',
    title: 'Carbon',
    spec: 'Coconut Shell Block',
    description: 'Strips free chlorine, chloramines, foul taste, and organic solvents.',
    icon: 'sparkles',
  },
  {
    step: '03',
    title: 'RO Membrane',
    spec: '0.0001 µm TFC',
    description: 'Rejects 95–99% of dissolved salts, fluoride, arsenic, and nitrates.',
    icon: 'shield',
  },
  {
    step: '04',
    title: 'UV',
    spec: '11W UV-C Quartz',
    description: 'Inactivates waterborne bacteria and cysts at flow rate without chemicals.',
    icon: 'sun',
  },
  {
    step: '05',
    title: 'Mineralizer',
    spec: 'Ca/Mg + Copper',
    description: 'Buffers post-RO acidity back to pH 7.2–7.6 with balanced electrolytes.',
    icon: 'droplets',
  },
];

export const BOOKING_HIGHLIGHTS = [
  {
    title: 'Calibrated Before/After TDS Audit',
    description:
      'Every technician logs raw input TDS vs. purified output ppm so you see real membrane rejection.',
    icon: 'gauge',
  },
  {
    title: 'Sealed OEM Cartridges Only',
    description:
      'Tamper-evident sediment, carbon, and RO membranes opened right in your kitchen.',
    icon: 'badgeCheck',
  },
  {
    title: 'Same-Day Urgent Leak Triage',
    description:
      'Active leaks, tank overflow, or no-dispense faults get prioritized over routine checkups.',
    icon: 'receipt',
  },
];

export const SERVICE_TYPE_OPTIONS = [
  { value: 'New AMS', label: 'New AMS / AMC Plan' },
  { value: 'Renewal', label: 'AMS / AMC Renewal' },
  { value: 'Repair', label: 'RO Repair & Filter Change' },
  { value: 'Demo', label: 'New Purifier Demo / Install' },
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Vikram Deshmukh',
    city: 'Kothrud, Pune',
    initials: 'VD',
    meta: 'Pro IoT · Pro Shield AMS',
    issueSolved: 'Mixed Tanker Water (1,350 ppm)',
    rating: 5,
    quote:
      'Our society switches between municipal lines and 1,350 ppm tanker water every week. The Pro IoT keeps output around 48 ppm, and a technician replaced our choked sediment cartridge the same evening I reported slow flow.',
  },
  {
    id: 2,
    name: 'Meera & Arjun Nair',
    city: 'Indiranagar, Bengaluru',
    initials: 'MN',
    meta: 'Compact · Essential Care',
    issueSolved: 'Tight Modular Counter + Hard Water',
    rating: 5,
    quote:
      'We needed something narrow enough to clear upper kitchen cabinets without wasting half a bucket of reject water. The Compact unit fits cleanly and the recovery rate cut our reject stream noticeably.',
  },
  {
    id: 3,
    name: 'Sandeep Kapoor',
    city: 'Sector 56, Gurugram',
    initials: 'SK',
    meta: 'Other Brand (AO Smith) · Pro Shield',
    issueSolved: 'Monsoon Silt & Salty Taste',
    rating: 5,
    quote:
      'Borewell water here turns muddy every monsoon and burns through membranes quickly. Moved our existing unit onto Pro Shield—they flushed the housing, swapped the pre-filter and RO membrane, and sent a proper digital bill.',
  },
];

export const CERTIFICATIONS = [
  { code: 'ISO 9001', title: 'ISO 9001:2015', subtitle: 'Standardized Service & Calibration SOP' },
  { code: 'WQA', title: 'WQA Gold Seal', subtitle: 'Certified TFC Membrane & Carbon Media' },
  { code: 'NSF', title: 'NSF/ANSI 58 & 42', subtitle: 'TDS Reduction & Material Safety Tested' },
];
