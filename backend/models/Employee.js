const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    jobs: [{ type: String }],
    experience: { type: String },
    skills: [{ type: String }], // multiple skills
    state: { type: String },
    district: { type: String },
    place: { type: String },
    address: { type: String },
    locations: [{ type: String }],
    fees: { type: Number, default: 0 },
    availability: {
      type: String,
      default: "available",
    },
    image: { type: String },
    password: { type: String },
    status: {
      type: String,
      enum: ["active", "inactive", "banned", "approved"],
      default: "inactive",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Employee", employeeSchema);
