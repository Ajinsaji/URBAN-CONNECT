const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },

    employeeId: { type: String },
    link: { type: String },       
    linkText: { type: String },

    // OTP & amount for booking confirmation
    completionOTP: { type: String },
    amount: { type: Number },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
