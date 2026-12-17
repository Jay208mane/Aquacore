import ServiceBooking, {
  ALLOWED_BOOKING_STATUSES,
  ALLOWED_SERVICE_TYPES,
} from '../models/ServiceBooking.js';
import ServiceTeam from '../models/ServiceTeam.js';
import sendEmailReceipt, { sendTeamAssignmentEmail } from '../utils/sendEmailReceipt.js';

/**
 * GET /api/bookings
 * Fetches all customer service & AMS bookings for the Admin Dashboard.
 */
export async function getAllBookings(req, res, next) {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.status = String(req.query.status);
    }

    const bookings = await ServiceBooking.find(filter).sort({ createdAt: -1 }).lean();
    return res.json({
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/bookings
 * Validates request body for unpaid/inspection bookings, generates a unique AC-XXXX ticketId,
 * saves to MongoDB, and sends an automatic HTML email receipt.
 */
export async function createBooking(req, res, next) {
  try {
    const {
      customerName = '',
      phone = '',
      email = '',
      cityPincode = '',
      purifierModel = '',
      serviceType = '',
      amsPlan = '',
      planName = '',
      preferredDate = null,
    } = req.body || {};

    const trimmedName = String(customerName).trim();
    const trimmedPhone = String(phone).trim();
    const trimmedEmail = String(email).trim().toLowerCase();
    const trimmedLocation = String(cityPincode).trim();
    const trimmedModel = String(purifierModel).trim();
    const trimmedServiceType = String(serviceType).trim();
    const trimmedPlan = String(amsPlan || planName || '').trim();

    if (
      !trimmedName ||
      !trimmedPhone ||
      !trimmedEmail ||
      !trimmedLocation ||
      !trimmedModel ||
      !trimmedServiceType
    ) {
      return res.status(400).json({
        error: 'Please fill in Name, Phone, Email, City/Pincode, Purifier Model, and Service Type.',
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const phoneDigits = trimmedPhone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      return res.status(400).json({
        error: 'Please enter a valid phone number (at least 7 digits).',
      });
    }

    if (!ALLOWED_SERVICE_TYPES.includes(trimmedServiceType)) {
      return res.status(400).json({
        error: `Invalid service type. Allowed values: ${ALLOWED_SERVICE_TYPES.join(', ')}.`,
      });
    }

    let parsedDate = null;
    if (preferredDate) {
      const candidate = new Date(preferredDate);
      if (Number.isNaN(candidate.getTime())) {
        return res.status(400).json({ error: 'Invalid preferred date format.' });
      }
      parsedDate = candidate;
    }

    const booking = await ServiceBooking.create({
      customerName: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
      cityPincode: trimmedLocation,
      purifierModel: trimmedModel,
      serviceType: trimmedServiceType,
      amsPlan: trimmedPlan,
      planName: trimmedPlan,
      preferredDate: parsedDate,
      amountPaid: 0,
      paymentStatus: 'Pending',
    });

    // Send HTML booking receipt email without blocking booking persistence
    const emailResult = await sendEmailReceipt(booking.toObject());

    return res.status(201).json({
      success: true,
      message: 'Service booking confirmed.',
      ticketId: booking.ticketId,
      emailSent: Boolean(emailResult?.sent),
      booking,
      data: booking,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/bookings/:ticketId
 * Looks up a booking by ticketId (e.g., AC-1024) or by phone number.
 */
export async function getBookingLookup(req, res, next) {
  try {
    const rawParam = String(req.params.ticketId || '').trim();
    if (!rawParam) {
      return res.status(400).json({ error: 'Ticket ID or phone number is required.' });
    }

    const upperParam = rawParam.toUpperCase();
    if (/^AC-\d+$/.test(upperParam)) {
      const booking = await ServiceBooking.findOne({ ticketId: upperParam }).lean();
      if (!booking) {
        return res.status(404).json({
          error: `No booking found with Ticket ID ${upperParam}.`,
        });
      }
      return res.json({ data: booking, matches: [booking] });
    }

    const digitsOnly = rawParam.replace(/\D/g, '');
    if (digitsOnly.length < 7) {
      return res.status(400).json({
        error: 'Enter a valid Ticket ID (e.g., AC-1024) or phone number (at least 7 digits).',
      });
    }

    const recentBookings = await ServiceBooking.find().sort({ createdAt: -1 }).limit(200).lean();
    const matches = recentBookings.filter(
      (item) =>
        item.phone === rawParam ||
        item.phone.replace(/\D/g, '').endsWith(digitsOnly) ||
        digitsOnly.endsWith(item.phone.replace(/\D/g, ''))
    );

    if (matches.length === 0) {
      return res.status(404).json({
        error: `No bookings found matching phone number ${rawParam}.`,
      });
    }

    return res.json({
      data: matches[0],
      matches,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/bookings/:id
 * Updates the workflow status (Pending, Scheduled, Completed, etc.) of a booking.
 */
export async function updateBookingStatus(req, res, next) {
  try {
    const status = String(req.body?.status || '').trim();
    if (!ALLOWED_BOOKING_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Status must be one of: ${ALLOWED_BOOKING_STATUSES.join(', ')}.`,
      });
    }

    const updated = await ServiceBooking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    return res.json({
      message: 'Booking status updated.',
      data: updated,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/bookings/:id/assign-team
 * Manually assigns or reassigns a booking to a ServiceTeam and updates activeAssignments counts.
 */
export async function assignTeamToBooking(req, res, next) {
  try {
    const booking = await ServiceBooking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    const rawTeamId = req.body?.teamId ? String(req.body.teamId).trim() : '';
    const previousTeamId = booking.assignedTeam ? String(booking.assignedTeam) : '';

    if (!rawTeamId) {
      if (previousTeamId) {
        await ServiceTeam.findOneAndUpdate(
          { _id: previousTeamId, activeAssignments: { $gt: 0 } },
          { $inc: { activeAssignments: -1 } }
        );
      }

      booking.assignedTeam = null;
      booking.assignedTeamName = '';
      booking.assignedTeamPhone = '';
      booking.assignedTeamLead = '';
      booking.assignedTeamWorkers = [];
      booking.assignedAt = null;
      await booking.save();

      return res.json({
        success: true,
        message: 'Team assignment cleared.',
        data: booking,
        emailSent: false,
      });
    }

    const targetTeam = await ServiceTeam.findById(rawTeamId);
    if (!targetTeam) {
      return res.status(404).json({ error: 'Selected service team not found.' });
    }

    if (previousTeamId !== String(targetTeam._id)) {
      if (previousTeamId) {
        await ServiceTeam.findOneAndUpdate(
          { _id: previousTeamId, activeAssignments: { $gt: 0 } },
          { $inc: { activeAssignments: -1 } }
        );
      }
      await ServiceTeam.findByIdAndUpdate(targetTeam._id, {
        $inc: { activeAssignments: 1 },
      });
    }

    booking.assignedTeam = targetTeam._id;
    booking.assignedTeamName = targetTeam.name;
    booking.assignedTeamPhone = targetTeam.phone;
    booking.assignedTeamLead = targetTeam.leadName;
    booking.assignedTeamWorkers = Array.isArray(targetTeam.workers)
      ? targetTeam.workers.map((w) => ({
          name: w.name || '',
          role: w.role || 'Technician',
          phone: w.phone || '',
        }))
      : [];
    booking.assignedAt = new Date();
    if (booking.status === 'Pending') {
      booking.status = 'Scheduled';
    }

    await booking.save();

    const emailResult = await sendTeamAssignmentEmail(booking.toObject());
    const emailSent = Boolean(emailResult?.sent);

    return res.json({
      success: true,
      message: emailSent
        ? `Assigned to ${targetTeam.name} & team details emailed to ${booking.email}.`
        : `Assigned to ${targetTeam.name}.`,
      data: booking,
      emailSent,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/bookings/:id
 * Deletes a ServiceBooking document by MongoDB ID for the Admin Panel.
 */
export async function deleteBooking(req, res, next) {
  try {
    const deleted = await ServiceBooking.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    if (deleted.assignedTeam) {
      await ServiceTeam.findOneAndUpdate(
        { _id: deleted.assignedTeam, activeAssignments: { $gt: 0 } },
        { $inc: { activeAssignments: -1 } }
      );
    }

    return res.json({
      success: true,
      deletedId: req.params.id,
    });
  } catch (error) {
    return next(error);
  }
}
