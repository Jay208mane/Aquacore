import Purifier from '../models/Purifier.js';
import { removeUploadedFile } from '../middleware/uploadMiddleware.js';

function parseFeatures(raw) {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw !== 'string') return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      // Fallback to comma-separated parsing
    }
  }

  return trimmed
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function makeSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * GET /api/purifiers
 * Returns all water purifiers sorted from entry to flagship price.
 */
export async function getPurifiers(_req, res, next) {
  try {
    const purifiers = await Purifier.find().sort({ price: 1 }).lean();
    res.json({
      count: purifiers.length,
      data: purifiers,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/purifiers
 * Creates a new water purifier (supports multipart/form-data image upload via Multer).
 */
export async function createPurifier(req, res, next) {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const category = String(body.category || '').trim();
    const filtrationStages = String(body.filtrationStages || '').trim();
    const tankCapacity = String(body.tankCapacity || '').trim();
    const price = Number(body.price);

    if (!name || !category || !filtrationStages || !tankCapacity || Number.isNaN(price)) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        error: 'Name, category, filtration stages, tank capacity, and numeric price are required.',
      });
    }

    const baseSlug = makeSlug(body.slug || name) || `purifier-${Date.now()}`;
    const existingSlug = await Purifier.exists({ slug: baseSlug });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const imageUrl = req.file
      ? `/uploads/${req.file.filename}`
      : String(body.imageUrl || '').trim();

    const purifier = await Purifier.create({
      name,
      slug,
      category,
      description: String(body.description || '').trim(),
      filtrationStages,
      tankCapacity,
      tdsRange: String(body.tdsRange || '200 – 2,000 ppm').trim(),
      recoveryRate: String(body.recoveryRate || '55% Recovery').trim(),
      membraneType: String(body.membraneType || '75 GPD TFC RO').trim(),
      powerRating: String(body.powerRating || '45W').trim(),
      dimensions: String(body.dimensions || '320 × 230 × 460 mm').trim(),
      warranty: String(body.warranty || '1-Yr Comprehensive').trim(),
      price,
      features: parseFeatures(body.features),
      imageUrl,
      isBestSeller: body.isBestSeller === true || body.isBestSeller === 'true',
    });

    return res.status(201).json({
      message: 'Purifier created.',
      data: purifier,
    });
  } catch (error) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return next(error);
  }
}

/**
 * PUT /api/purifiers/:id
 * Updates purifier details and optionally replaces its uploaded image.
 */
export async function updatePurifier(req, res, next) {
  try {
    const existing = await Purifier.findById(req.params.id);
    if (!existing) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(404).json({ error: 'Purifier not found.' });
    }

    const body = req.body || {};
    const oldImageUrl = existing.imageUrl;

    if (body.name !== undefined) existing.name = String(body.name).trim();
    if (body.slug !== undefined && String(body.slug).trim()) {
      existing.slug = makeSlug(body.slug);
    }
    if (body.category !== undefined) existing.category = String(body.category).trim();
    if (body.description !== undefined) existing.description = String(body.description).trim();
    if (body.filtrationStages !== undefined) {
      existing.filtrationStages = String(body.filtrationStages).trim();
    }
    if (body.tankCapacity !== undefined) existing.tankCapacity = String(body.tankCapacity).trim();
    if (body.tdsRange !== undefined) existing.tdsRange = String(body.tdsRange).trim();
    if (body.recoveryRate !== undefined) existing.recoveryRate = String(body.recoveryRate).trim();
    if (body.membraneType !== undefined) existing.membraneType = String(body.membraneType).trim();
    if (body.powerRating !== undefined) existing.powerRating = String(body.powerRating).trim();
    if (body.dimensions !== undefined) existing.dimensions = String(body.dimensions).trim();
    if (body.warranty !== undefined) existing.warranty = String(body.warranty).trim();
    if (body.price !== undefined && body.price !== '') {
      const parsedPrice = Number(body.price);
      if (Number.isNaN(parsedPrice)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return res.status(400).json({ error: 'Price must be a valid number.' });
      }
      existing.price = parsedPrice;
    }
    if (body.features !== undefined) existing.features = parseFeatures(body.features);
    if (body.isBestSeller !== undefined) {
      existing.isBestSeller = body.isBestSeller === true || body.isBestSeller === 'true';
    }

    if (req.file) {
      existing.imageUrl = `/uploads/${req.file.filename}`;
    } else if (body.imageUrl !== undefined) {
      existing.imageUrl = String(body.imageUrl).trim();
    }

    await existing.save();

    if (req.file && oldImageUrl && oldImageUrl !== existing.imageUrl) {
      removeUploadedFile(oldImageUrl);
    }

    return res.json({
      message: 'Purifier updated.',
      data: existing,
    });
  } catch (error) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return next(error);
  }
}

/**
 * DELETE /api/purifiers/:id
 * Deletes a purifier and cleans up its uploaded image file if stored in /uploads/.
 */
export async function deletePurifier(req, res, next) {
  try {
    const deleted = await Purifier.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Purifier not found.' });
    }

    removeUploadedFile(deleted.imageUrl);
    return res.json({
      message: 'Purifier deleted.',
      data: deleted,
    });
  } catch (error) {
    return next(error);
  }
}
