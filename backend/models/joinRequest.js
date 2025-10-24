const mongoose = require("mongoose");

const joinRequestSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String },
    contactNumber: { type: String, required: true },
    job: { type: String, required: true },
    jobTitle: { type: String },
    experience: { type: String },
    skills: [{ type: String }],   // ✅ updated to array of strings
    state: { type: String },
    district: { type: String },
    place: { type: String },
    address: { type: String },
    locations: [{ type: String }],
    fee: { type: Number },
    image: { type: String },
    status: {
      type: String,
      enum: ["pending", "inactive", "active", "rejected", "approved"],
      default: "pending",
    },
    employeeId: { type: String },
    password: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("JoinRequest", joinRequestSchema);
