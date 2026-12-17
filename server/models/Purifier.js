import mongoose from 'mongoose';

const purifierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Purifier name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Purifier slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Purifier category is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    filtrationStages: {
      type: String,
      required: [true, 'Filtration stages description is required'],
      trim: true,
    },
    tankCapacity: {
      type: String,
      required: [true, 'Tank capacity is required'],
      trim: true,
    },
    tdsRange: {
      type: String,
      default: '200 – 2,000 ppm',
      trim: true,
    },
    recoveryRate: {
      type: String,
      default: '55% Water Recovery',
      trim: true,
    },
    membraneType: {
      type: String,
      default: '75 GPD TFC RO Membrane',
      trim: true,
    },
    powerRating: {
      type: String,
      default: '45W',
      trim: true,
    },
    dimensions: {
      type: String,
      default: '320 × 230 × 460 mm',
      trim: true,
    },
    warranty: {
      type: String,
      default: '1-Year Comprehensive',
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be positive'],
    },
    features: {
      type: [String],
      default: [],
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Purifier = mongoose.model('Purifier', purifierSchema);
export default Purifier;
