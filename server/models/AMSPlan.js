import mongoose from 'mongoose';

const amsPlanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'AMS plan name is required'],
      unique: true,
      trim: true,
    },
    tagline: {
      type: String,
      default: '',
      trim: true,
    },
    pricePerYear: {
      type: Number,
      required: [true, 'Annual price is required'],
      min: [0, 'Annual price must be positive'],
    },
    annualVisits: {
      type: String,
      required: [true, 'Annual visits coverage is required'],
      trim: true,
    },
    filterReplacements: {
      type: String,
      required: [true, 'Filter replacements coverage is required'],
      trim: true,
    },
    partsCoverage: {
      type: String,
      required: [true, 'Parts coverage details are required'],
      trim: true,
    },
    responseTime: {
      type: String,
      required: [true, 'Response time SLA is required'],
      trim: true,
    },
    features: {
      type: [String],
      default: [],
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const AMSPlan = mongoose.model('AMSPlan', amsPlanSchema);
export default AMSPlan;
