import AMSPlan from '../models/AMSPlan.js';

function parseFeatures(raw) {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw !== 'string') return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * GET /api/ams-plans
 * Returns all Annual Maintenance Service (AMS/AMC) plans sorted by annual price.
 */
export async function getAMSPlans(_req, res, next) {
  try {
    const plans = await AMSPlan.find().sort({ pricePerYear: 1 }).lean();
    res.json({
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/ams-plans
 * Creates a new AMS/AMC plan.
 */
export async function createAMSPlan(req, res, next) {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const pricePerYear = Number(body.pricePerYear);
    const annualVisits = String(body.annualVisits || '').trim();
    const filterReplacements = String(body.filterReplacements || '').trim();
    const partsCoverage = String(body.partsCoverage || '').trim();
    const responseTime = String(body.responseTime || '').trim();

    if (
      !name ||
      Number.isNaN(pricePerYear) ||
      !annualVisits ||
      !filterReplacements ||
      !partsCoverage ||
      !responseTime
    ) {
      return res.status(400).json({
        error:
          'Plan name, annual price, visits, replacements, parts coverage, and response time are required.',
      });
    }

    const plan = await AMSPlan.create({
      name,
      tagline: String(body.tagline || '').trim(),
      pricePerYear,
      annualVisits,
      filterReplacements,
      partsCoverage,
      responseTime,
      features: parseFeatures(body.features),
      isPopular: body.isPopular === true || body.isPopular === 'true',
    });

    return res.status(201).json({
      message: 'AMS plan created.',
      data: plan,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/ams-plans/:id
 * Updates an existing AMS/AMC plan.
 */
export async function updateAMSPlan(req, res, next) {
  try {
    const plan = await AMSPlan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ error: 'AMS plan not found.' });
    }

    const body = req.body || {};
    if (body.name !== undefined) plan.name = String(body.name).trim();
    if (body.tagline !== undefined) plan.tagline = String(body.tagline).trim();
    if (body.pricePerYear !== undefined && body.pricePerYear !== '') {
      const parsed = Number(body.pricePerYear);
      if (Number.isNaN(parsed)) {
        return res.status(400).json({ error: 'pricePerYear must be a valid number.' });
      }
      plan.pricePerYear = parsed;
    }
    if (body.annualVisits !== undefined) plan.annualVisits = String(body.annualVisits).trim();
    if (body.filterReplacements !== undefined) {
      plan.filterReplacements = String(body.filterReplacements).trim();
    }
    if (body.partsCoverage !== undefined) plan.partsCoverage = String(body.partsCoverage).trim();
    if (body.responseTime !== undefined) plan.responseTime = String(body.responseTime).trim();
    if (body.features !== undefined) plan.features = parseFeatures(body.features);
    if (body.isPopular !== undefined) {
      plan.isPopular = body.isPopular === true || body.isPopular === 'true';
    }

    await plan.save();
    return res.json({
      message: 'AMS plan updated.',
      data: plan,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/ams-plans/:id
 * Deletes an AMS/AMC plan.
 */
export async function deleteAMSPlan(req, res, next) {
  try {
    const deleted = await AMSPlan.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'AMS plan not found.' });
    }
    return res.json({
      message: 'AMS plan deleted.',
      data: deleted,
    });
  } catch (error) {
    return next(error);
  }
}
