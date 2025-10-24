const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true },
    employeeName: { type: String },
    job: { type: String },
    fees: { type: Number, default: 0 },

    userId: { type: String, required: true },
    userName: { type: String, required: true },
    userContact: { type: String, required: true },
    userAddress: { type: String, required: true },

    date: { type: Date, required: true },
    time: { type: String },
    issue: { type: String, required: true },
    cancellationReason: { type: String },

    status: {
      type: String,
      enum: [
        "pending",
        "approved",
        "rejected",
        "completed",
        "verified",
        "cancelled",
        "pending-user-confirm",
      ],
      default: "pending",
    },

    amountReceivedByEmployee: { type: Number },
    amountPaidByUser: { type: Number },
    completionOTP: { type: String },
    completionStatus: {
      type: String,
      enum: ["pending", "completed", "discrepancy"],
      default: "pending",
    },

    otpSubmitted: { type: Boolean, default: false },
    userAmountVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
