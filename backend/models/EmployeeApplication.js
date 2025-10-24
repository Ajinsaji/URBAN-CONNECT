const mongoose = require('mongoose');

const employeeApplicationSchema = new mongoose.Schema(
  {
    employeeId: { type: String, unique: true }, // Unique employee code
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String, required: true },
    job: { type: String },
    jobs: { type: [String], default: [] }, // In case you assign multiple jobs later
    skills: { type: String },
    state: { type: String },
    district: { type: String },
    place: { type: String },
    locations: { type: [String], default: [] }, // Better to keep as array
    experience: { type: Number, default: 0 },
    fees: { type: Number, default: 0 },
    availability: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['active', 'inactive', 'pending', 'approved', 'rejected'],
      default: 'pending'
    },
    appliedAt: { type: Date, default: Date.now }
  },
  { timestamps: true } // Automatically creates createdAt & updatedAt
);

module.exports = mongoose.model('EmployeeApplication', employeeApplicationSchema);
