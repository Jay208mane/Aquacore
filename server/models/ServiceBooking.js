import crypto from 'crypto';
import mongoose from 'mongoose';

export const ALLOWED_SERVICE_TYPES = ['New AMS', 'Renewal', 'Repair', 'Demo'];
export const ALLOWED_BOOKING_STATUSES = [
  'Pending',
  'Scheduled',
  'Confirmed',
  'Assigned',
  'Completed',
  'Cancelled',
];
export const ALLOWED_PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed'];

const serviceBookingSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email address is required'],
    lowercase: true,
    trim: true,
  },
  cityPincode: {
    type: String,
    required: [true, 'City / Pincode is required'],
    trim: true,
  },
  purifierModel: {
    type: String,
    required: [true, 'Purifier model is required'],
    trim: true,
  },
  serviceType: {
    type: String,
    required: [true, 'Service type is required'],
    enum: {
      values: ALLOWED_SERVICE_TYPES,
      message: `Service type must be one of: ${ALLOWED_SERVICE_TYPES.join(', ')}`,
    },
  },
  amsPlan: {
    type: String,
    default: '',
    trim: true,
  },
  planName: {
    type: String,
    default: '',
    trim: true,
  },
  preferredDate: {
    type: Date,
    default: null,
  },
  amountPaid: {
    type: Number,
    default: 0,
    min: [0, 'Amount paid cannot be negative'],
  },
  paymentStatus: {
    type: String,
    enum: ALLOWED_PAYMENT_STATUSES,
    default: 'Pending',
  },
  razorpayOrderId: {
    type: String,
    default: '',
    trim: true,
  },
  razorpayPaymentId: {
    type: String,
    default: '',
    trim: true,
  },
  assignedTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ServiceTeam',
    default: null,
  },
  assignedTeamName: {
    type: String,
    default: '',
    trim: true,
  },
  assignedTeamPhone: {
    type: String,
    default: '',
    trim: true,
  },
  assignedTeamLead: {
    type: String,
    default: '',
    trim: true,
  },
  assignedTeamWorkers: {
    type: [
      {
        name: { type: String, trim: true, default: '' },
        role: { type: String, trim: true, default: 'Technician' },
        phone: { type: String, trim: true, default: '' },
      },
    ],
    default: [],
  },
  assignedAt: {
    type: Date,
    default: null,
  },
  ticketId: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ALLOWED_BOOKING_STATUSES,
    default: 'Pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

/**
 * Generates a unique ticket ID such as AC-1024 before schema validation runs.
 */
serviceBookingSchema.pre('validate', async function assignUniqueTicketId() {
  if (this.ticketId) return;

  const ServiceBookingModel = this.constructor;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = crypto.randomInt(1000, 9999);
    const candidate = `AC-${code}`;
    const existing = await ServiceBookingModel.exists({ ticketId: candidate });
    if (!existing) {
      this.ticketId = candidate;
      return;
    }
  }

  this.ticketId = `AC-${crypto.randomInt(100000, 999999)}`;
});

const ServiceBooking = mongoose.model('ServiceBooking', serviceBookingSchema);
export default ServiceBooking;
