import mongoose from 'mongoose';

export const TEAM_SPECIALIZATIONS = [
  'Installation & Fitting',
  'AMS Maintenance',
  'All-in-One',
];

export const TEAM_STATUSES = ['Available', 'Busy', 'Off Duty'];

const serviceTeamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Team name is required'],
      trim: true,
    },
    leadName: {
      type: String,
      required: [true, 'Lead technician name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Team contact phone is required'],
      trim: true,
    },
    serviceArea: {
      type: String,
      default: '',
      trim: true,
    },
    specialization: {
      type: String,
      enum: {
        values: TEAM_SPECIALIZATIONS,
        message: `Specialization must be one of: ${TEAM_SPECIALIZATIONS.join(', ')}`,
      },
      default: 'All-in-One',
    },
    status: {
      type: String,
      enum: {
        values: TEAM_STATUSES,
        message: `Status must be one of: ${TEAM_STATUSES.join(', ')}`,
      },
      default: 'Available',
    },
    activeAssignments: {
      type: Number,
      default: 0,
      min: [0, 'Active assignments cannot be negative'],
    },
    workers: {
      type: [
        {
          name: {
            type: String,
            required: [true, 'Worker name is required'],
            trim: true,
          },
          role: {
            type: String,
            default: 'Technician',
            trim: true,
          },
          phone: {
            type: String,
            default: '',
            trim: true,
          },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const ServiceTeam = mongoose.model('ServiceTeam', serviceTeamSchema);
export default ServiceTeam;
