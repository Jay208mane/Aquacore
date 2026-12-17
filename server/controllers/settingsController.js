import SiteSettings, { DEFAULT_SITE_SETTINGS } from '../models/SiteSettings.js';

/**
 * GET /api/settings
 * Returns the persisted site settings document, or sensible defaults if not customized yet.
 */
export async function getSettings(_req, res, next) {
  try {
    const doc = await SiteSettings.findOne({ key: 'global' }).lean();
    return res.json({
      data: doc || { key: 'global', ...DEFAULT_SITE_SETTINGS },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/settings
 * Upserts site headline, subheadline, helpline number, and contact metadata.
 */
export async function updateSettings(req, res, next) {
  try {
    const body = req.body || {};
    const updateFields = {};

    const allowedKeys = [
      'heroEyebrow',
      'heroHeadline',
      'heroSubheadline',
      'helplineNumber',
      'supportHours',
      'contactEmail',
      'serviceCoverage',
    ];

    allowedKeys.forEach((key) => {
      if (body[key] !== undefined) {
        updateFields[key] = String(body[key]).trim();
      }
    });

    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'global' },
      { $set: updateFields, $setOnInsert: { key: 'global' } },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.json({
      message: 'Site settings saved.',
      data: updated,
    });
  } catch (error) {
    return next(error);
  }
}
