import mongoose from 'mongoose';

export const DEFAULT_SITE_SETTINGS = {
  heroEyebrow: 'High-Recovery RO Purifiers & Scheduled AMS Care',
  heroHeadline: 'Pure Water, Smarter Living',
  heroSubheadline:
    'Engineered for borewell, tanker, and high-TDS municipal lines up to 2,000 ppm—with 60% water recovery and doorstep Annual Maintenance Service that keeps output under 60 ppm year-round.',
  helplineNumber: '1800-419-7873',
  supportHours: 'Mon – Sun · 8:00 AM – 9:00 PM',
  contactEmail: 'care@aquacore.example',
  serviceCoverage: 'Serving 45+ metro zones · Same-day leak dispatch',
};

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'global',
      unique: true,
    },
    heroEyebrow: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.heroEyebrow,
      trim: true,
    },
    heroHeadline: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.heroHeadline,
      trim: true,
    },
    heroSubheadline: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.heroSubheadline,
      trim: true,
    },
    helplineNumber: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.helplineNumber,
      trim: true,
    },
    supportHours: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.supportHours,
      trim: true,
    },
    contactEmail: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.contactEmail,
      trim: true,
    },
    serviceCoverage: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.serviceCoverage,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
export default SiteSettings;
