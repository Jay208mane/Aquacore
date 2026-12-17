import ServiceTeam, { TEAM_SPECIALIZATIONS, TEAM_STATUSES } from '../models/ServiceTeam.js';
import ServiceBooking from '../models/ServiceBooking.js';

/**
 * Normalizes worker/technician entries from an array or delimited string.
 */
function sanitizeWorkers(rawWorkers) {
  if (Array.isArray(rawWorkers)) {
    return rawWorkers
      .map((worker) => ({
        name: String(worker?.name || '').trim(),
        role: String(worker?.role || 'Technician').trim() || 'Technician',
        phone: String(worker?.phone || '').trim(),
      }))
      .filter((worker) => worker.name);
  }

  if (typeof rawWorkers === 'string' && rawWorkers.trim()) {
    return rawWorkers
      .split(/[\n,]/)
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry) => {
        const [name = '', role = 'Technician', phone = ''] = entry.split('|').map((s) => s.trim());
        return { name, role: role || 'Technician', phone };
      })
      .filter((worker) => worker.name);
  }

  return [];
}

/**
 * GET /api/teams
 * Lists all fitting/maintenance teams along with actual booking assignment counts.
 */
export async function getTeams(_req, res, next) {
  try {
    const [teams, counts] = await Promise.all([
      ServiceTeam.find().sort({ activeAssignments: 1, createdAt: -1 }).lean(),
      ServiceBooking.aggregate([
        { $match: { assignedTeam: { $ne: null } } },
        { $group: { _id: '$assignedTeam', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
    const enriched = teams.map((team) => ({
      ...team,
      assignedBookingsCount: countMap.get(String(team._id)) ?? team.activeAssignments ?? 0,
    }));

    return res.json({
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/teams
 * Creates a new service & installation team.
 */
export async function createTeam(req, res, next) {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const leadName = String(body.leadName || '').trim();
    const phone = String(body.phone || '').trim();
    const serviceArea = String(body.serviceArea || '').trim();
    const specialization = String(body.specialization || 'All-in-One').trim();
    const status = String(body.status || 'Available').trim();
    const workers = sanitizeWorkers(body.workers);

    if (!name || !leadName || !phone) {
      return res.status(400).json({
        error: 'Team name, lead technician name, and phone number are required.',
      });
    }

    if (!TEAM_SPECIALIZATIONS.includes(specialization)) {
      return res.status(400).json({
        error: `Specialization must be one of: ${TEAM_SPECIALIZATIONS.join(', ')}.`,
      });
    }

    if (!TEAM_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Status must be one of: ${TEAM_STATUSES.join(', ')}.`,
      });
    }

    const team = await ServiceTeam.create({
      name,
      leadName,
      phone,
      serviceArea,
      specialization,
      status,
      workers,
    });

    return res.status(201).json({
      message: 'Service team created.',
      data: { ...team.toObject(), assignedBookingsCount: 0 },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/teams/:id
 * Updates service team details or availability status.
 */
export async function updateTeam(req, res, next) {
  try {
    const team = await ServiceTeam.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ error: 'Service team not found.' });
    }

    const body = req.body || {};
    if (body.name !== undefined) team.name = String(body.name).trim();
    if (body.leadName !== undefined) team.leadName = String(body.leadName).trim();
    if (body.phone !== undefined) team.phone = String(body.phone).trim();
    if (body.serviceArea !== undefined) team.serviceArea = String(body.serviceArea).trim();
    if (body.workers !== undefined) team.workers = sanitizeWorkers(body.workers);
    if (body.specialization !== undefined) {
      const spec = String(body.specialization).trim();
      if (!TEAM_SPECIALIZATIONS.includes(spec)) {
        return res.status(400).json({ error: 'Invalid specialization value.' });
      }
      team.specialization = spec;
    }
    if (body.status !== undefined) {
      const nextStatus = String(body.status).trim();
      if (!TEAM_STATUSES.includes(nextStatus)) {
        return res.status(400).json({ error: 'Invalid status value.' });
      }
      team.status = nextStatus;
    }

    await team.save();

    const assignedBookingsCount = await ServiceBooking.countDocuments({ assignedTeam: team._id });

    return res.json({
      message: 'Service team updated.',
      data: { ...team.toObject(), assignedBookingsCount },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/teams/:id
 * Deletes a service team and clears dangling ObjectId references on existing bookings.
 */
export async function deleteTeam(req, res, next) {
  try {
    const deleted = await ServiceTeam.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Service team not found.' });
    }

    await ServiceBooking.updateMany(
      { assignedTeam: req.params.id },
      { $set: { assignedTeam: null } }
    );

    return res.json({
      success: true,
      deletedId: req.params.id,
    });
  } catch (error) {
    return next(error);
  }
}
