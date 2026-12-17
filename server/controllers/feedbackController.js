import Feedback from '../models/Feedback.js';

/**
 * GET /api/feedback
 * Returns all customer feedback sorted newest first.
 */
export async function getFeedback(_req, res, next) {
  try {
    const feedbackList = await Feedback.find().sort({ createdAt: -1 }).lean();
    return res.json({
      count: feedbackList.length,
      data: feedbackList,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/feedback
 * Validates and stores a new customer review & star rating.
 */
export async function createFeedback(req, res, next) {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const city = String(body.city || '').trim();
    const purifierModel = String(body.purifierModel || '').trim();
    const rating = Math.round(Number(body.rating));
    const comment = String(body.comment || '').trim();

    if (!name) {
      return res.status(400).json({ error: 'Name is required.' });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
    }

    if (!comment) {
      return res.status(400).json({ error: 'Please write a short feedback comment.' });
    }

    if (comment.length > 300) {
      return res.status(400).json({ error: 'Feedback comment must be 300 characters or less.' });
    }

    const saved = await Feedback.create({
      name,
      city,
      purifierModel,
      rating,
      comment,
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you for your feedback!',
      data: saved,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/feedback/:id
 * Admin-only deletion of unwanted feedback entries.
 */
export async function deleteFeedback(req, res, next) {
  try {
    const deleted = await Feedback.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Feedback entry not found.' });
    }

    return res.json({
      success: true,
      deletedId: req.params.id,
      message: 'Feedback removed.',
    });
  } catch (error) {
    return next(error);
  }
}
