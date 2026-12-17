import crypto from 'crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import Razorpay from 'razorpay';
import ServiceBooking, { ALLOWED_SERVICE_TYPES } from '../models/ServiceBooking.js';
import assignBestAvailableTeam from '../utils/assignServiceTeam.js';
import sendEmailReceipt from '../utils/sendEmailReceipt.js';

const router = Router();

function isLiveRazorpayConfigured() {
  const mode = String(process.env.PAYMENT_MODE || '').toLowerCase().trim();
  const keyId = String(process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || '').trim();

  const looksLikePlaceholder =
    !keyId ||
    !keySecret ||
    keyId.includes('xxxx') ||
    keySecret.includes('your_razorpay_secret') ||
    keySecret.length < 10;

  if (looksLikePlaceholder) return false;
  if (mode === 'dummy') return false;
  return mode === 'live' || keyId.startsWith('rzp_');
}

/**
 * POST /api/payments/create-order
 * Creates either a Demo order (dummy mode) or a real Razorpay order (live mode).
 */
router.post('/create-order', async (req, res, next) => {
  try {
    const amountInr = Number(req.body?.amount);
    const amsPlan = String(req.body?.amsPlan || '').trim();
    const purifierModel = String(req.body?.purifierModel || '').trim();

    if (!Number.isFinite(amountInr) || amountInr <= 0) {
      return res.status(400).json({ error: 'A valid positive INR amount is required.' });
    }

    const amountPaise = Math.round(amountInr * 100);

    if (!isLiveRazorpayConfigured()) {
      const randomId = crypto.randomBytes(4).toString('hex').toUpperCase();
      return res.json({
        orderId: `order_DEMO_${randomId}`,
        amount: amountPaise,
        amountInr,
        currency: 'INR',
        mode: 'dummy',
        amsPlan,
        purifierModel,
      });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `ac_rcpt_${Date.now()}`,
      notes: {
        amsPlan,
        purifierModel,
      },
    });

    return res.json({
      orderId: order.id,
      amount: order.amount,
      amountInr,
      currency: order.currency || 'INR',
      mode: 'live',
      keyId: process.env.RAZORPAY_KEY_ID,
      amsPlan,
      purifierModel,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/payments/verify
 * Verifies Razorpay signature (dummy or live), persists the paid ServiceBooking,
 * and triggers automatic full-detail SMS + HTML email receipt.
 */
router.post('/verify', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'MongoDB is not connected. Start MongoDB and check MONGO_URI in server/.env.',
      });
    }

    const {
      razorpay_order_id = '',
      razorpay_payment_id = '',
      razorpay_signature = '',
      bookingData = {},
    } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Incomplete payment verification payload.' });
    }

    const isLive = isLiveRazorpayConfigured();
    if (isLive) {
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({ error: 'Razorpay payment signature verification failed.' });
      }
    } else if (razorpay_signature !== 'sig_demo_verified') {
      return res.status(400).json({ error: 'Demo payment verification failed.' });
    }

    const customerName = String(bookingData.customerName || '').trim();
    const phone = String(bookingData.phone || '').trim();
    const email = String(bookingData.email || '').trim().toLowerCase();
    const cityPincode = String(bookingData.cityPincode || '').trim();
    const purifierModel = String(bookingData.purifierModel || '').trim();
    const serviceType = String(bookingData.serviceType || 'New AMS').trim();
    const amsPlan = String(bookingData.amsPlan || bookingData.planName || '').trim();
    const amountPaid = Number(bookingData.amountPaid || 0);

    if (!customerName || !phone || !email || !cityPincode || !purifierModel) {
      return res.status(400).json({
        error: 'Name, Phone, Email, City/Pincode, and Purifier Model are required.',
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    if (!ALLOWED_SERVICE_TYPES.includes(serviceType)) {
      return res.status(400).json({ error: 'Invalid service type.' });
    }

    let parsedDate = null;
    if (bookingData.preferredDate) {
      const candidate = new Date(bookingData.preferredDate);
      if (!Number.isNaN(candidate.getTime())) {
        parsedDate = candidate;
      }
    }

    // Automatically assign the best available fitting/AMS team before sending receipt
    let assignedTeam = null;
    try {
      assignedTeam = await assignBestAvailableTeam(cityPincode);
    } catch (assignErr) {
      console.warn(`[team] Auto-assignment skipped: ${assignErr.message}`);
    }

    const booking = await ServiceBooking.create({
      customerName,
      phone,
      email,
      cityPincode,
      purifierModel,
      serviceType,
      amsPlan,
      planName: amsPlan,
      preferredDate: parsedDate,
      amountPaid: Number.isFinite(amountPaid) ? amountPaid : 0,
      paymentStatus: 'Paid',
      razorpayOrderId: String(razorpay_order_id).trim(),
      razorpayPaymentId: String(razorpay_payment_id).trim(),
      assignedTeam: assignedTeam?._id || null,
      assignedTeamName: assignedTeam?.name || '',
      assignedTeamPhone: assignedTeam?.phone || '',
      assignedTeamLead: assignedTeam?.leadName || '',
      assignedTeamWorkers: Array.isArray(assignedTeam?.workers)
        ? assignedTeam.workers.map((w) => ({
            name: w.name || '',
            role: w.role || 'Technician',
            phone: w.phone || '',
          }))
        : [],
      assignedAt: assignedTeam ? new Date() : null,
      status: assignedTeam ? 'Scheduled' : 'Confirmed',
    });

    const emailResult = await sendEmailReceipt(booking.toObject());

    return res.status(201).json({
      success: true,
      ticketId: booking.ticketId,
      booking,
      emailSent: Boolean(emailResult?.sent),
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
