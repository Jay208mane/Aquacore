import dns from 'node:dns';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Purifier from './models/Purifier.js';
import AMSPlan from './models/AMSPlan.js';
import ServiceTeam from './models/ServiceTeam.js';
import Feedback from './models/Feedback.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

// Fix querySrv ECONNREFUSED on Windows / office Wi-Fi DNS
dns.setServers(['8.8.8.8', '1.1.1.1']);

const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aquacore';

const SEED_PURIFIERS = [
  {
    name: 'Compact',
    slug: 'compact',
    category: 'Compact',
    description: 'Wall-mountable or countertop chassis sized for apartment kitchens and 2–3 person households.',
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
    name: 'Pro IoT',
    slug: 'pro-iot',
    category: 'Pro IoT',
    description: 'High-recovery system built for mixed borewell and tanker supply with inline TDS & filter telemetry.',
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
    name: 'Elite Hot & Cold',
    slug: 'elite-hot-cold',
    category: 'Elite',
    description: 'Dual-temperature dispenser delivering 6°C chilled, ambient, or 92°C brew-ready water on demand.',
    filtrationStages: '8-Stage RO + UV + Alkaline + Cu',
    tankCapacity: '12L Dual-Temp Tank',
    tdsRange: '200 – 2,500 ppm',
    recoveryRate: '62% Dual-Pass RO',
    membraneType: 'Filmtec™ 100 GPD RO',
    powerRating: '48W RO / 580W Instant Heat',
    dimensions: '360 × 280 × 520 mm',
    warranty: '2-Yr Unit + Heater Core',
    price: 29999,
    features: ['6°C / 92°C Dual Tap', 'Child-Safe Hot Lock', 'Alkaline pH 7.5'],
    imageUrl: '/assets/purifier-pro-iot.png',
    isBestSeller: false,
  },
];

const SEED_AMS_PLANS = [
  {
    name: 'Essential Care',
    tagline: 'Preventive filter hygiene and TDS calibration for steady municipal water lines.',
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
    name: 'Pro Shield',
    tagline: 'Full cartridge, RO membrane, and pump protection for borewell and high-TDS supply.',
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
    name: 'Premium Ultimate',
    tagline: 'End-to-end coverage for high-usage families, offices, and dual-temp dispensers.',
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

const SEED_TEAMS = [
  {
    name: 'Team Alpha — Miraj & Sangli',
    leadName: 'Suresh Patil',
    phone: '+91 98220 41105',
    serviceArea: 'Miraj, Sangli, 416410, 416416',
    specialization: 'All-in-One',
    status: 'Available',
    activeAssignments: 0,
    workers: [
      { name: 'Rohan Mane', role: 'Senior RO Fitter', phone: '+91 98220 41112' },
      { name: 'Deepak Jadhav', role: 'Plumbing & TDS Specialist', phone: '+91 98220 41119' },
    ],
  },
  {
    name: 'Team Beta — Pune West',
    leadName: 'Amit Kulkarni',
    phone: '+91 98201 55290',
    serviceArea: 'Pune, Kothrud, Baner, 411038, 411045',
    specialization: 'Installation & Fitting',
    status: 'Available',
    activeAssignments: 0,
    workers: [
      { name: 'Prasad Deshmukh', role: 'Lead Installer', phone: '+91 98201 55295' },
      { name: 'Nikhil Shinde', role: 'IoT & UV Technician', phone: '+91 98201 55298' },
    ],
  },
  {
    name: 'Team Gamma — Bengaluru East',
    leadName: 'Karthik Rao',
    phone: '+91 99001 73420',
    serviceArea: 'Bengaluru, Indiranagar, Koramangala, 560034, 560038',
    specialization: 'AMS Maintenance',
    status: 'Available',
    activeAssignments: 0,
    workers: [
      { name: 'Vikram Gowda', role: 'Membrane & Filter Specialist', phone: '+91 99001 73425' },
      { name: 'Arun Nair', role: 'AMS Field Technician', phone: '+91 99001 73429' },
    ],
  },
];

const SEED_FEEDBACK = [
  {
    name: 'Snehal Joshi',
    city: 'Miraj',
    purifierModel: 'Pro IoT',
    rating: 5,
    comment:
      'Borewell TDS used to hit 1,450 ppm every summer. Pro IoT keeps drinking water crisp around 45 ppm and our quarterly AMS filter change happens right on schedule.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
  },
  {
    name: 'Rajendra Patwardhan',
    city: 'Sangli',
    purifierModel: 'AMS / Service',
    rating: 5,
    comment:
      'Booked the Pro Shield plan at 9 AM after noticing low flow. Team Alpha arrived before lunch, replaced the sediment filter cleanly, and verified TDS output.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4),
  },
  {
    name: 'Pranjal Deshpande',
    city: 'Kolhapur',
    purifierModel: 'Elite Hot & Cold',
    rating: 5,
    comment:
      'The instant hot water tap saves so much time for morning tea and infant feeds. Zero plastic aftertaste thanks to the stainless steel storage tank.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
  },
  {
    name: 'Siddharth Chavan',
    city: 'Pune',
    purifierModel: 'Compact',
    rating: 4,
    comment:
      'Fits neatly beside our sink without crowding the counter. Quiet pump operation and transparent GST invoice with exact installation team details.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
  },
  {
    name: 'Meenal Kulkarni',
    city: 'Miraj',
    purifierModel: 'Pro IoT',
    rating: 5,
    comment:
      'Switched from bottled cans to AquaCore six months ago. Love how the copper mineralizer keeps taste natural while cutting reject water noticeably.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1),
  },
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log(`[seed] Connected to MongoDB at ${MONGO_URI}`);

    await Promise.all([
      Purifier.deleteMany({}),
      AMSPlan.deleteMany({}),
      ServiceTeam.deleteMany({}),
      Feedback.deleteMany({}),
    ]);

    const [insertedPurifiers, insertedPlans, insertedTeams, insertedFeedback] = await Promise.all([
      Purifier.insertMany(SEED_PURIFIERS),
      AMSPlan.insertMany(SEED_AMS_PLANS),
      ServiceTeam.insertMany(SEED_TEAMS),
      Feedback.insertMany(SEED_FEEDBACK),
    ]);

    console.log(
      `[seed] Seeded ${insertedPurifiers.length} purifiers, ${insertedPlans.length} AMS plans, ${insertedTeams.length} service teams, and ${insertedFeedback.length} feedback reviews.`
    );
  } catch (error) {
    console.error('[seed] Failed to seed database:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('[seed] Disconnected from MongoDB.');
  }
}

seedDatabase();
