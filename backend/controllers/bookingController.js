const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Employee = require("../models/Employee");
const Notification = require("../models/Notification");


exports.createBooking = async (req, res) => {
  try {
    const { employeeId, userId, userName, userContact, userAddress, date, time, issue } = req.body;

    if (!employeeId || !userId || !userName || !userContact || !userAddress || !date || !issue) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    const employee = await Employee.findOne({ employeeId });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    const newBooking = new Booking({
      employeeId,
      employeeName: employee.name,
      job: employee.jobs?.[0] || "Not Assigned",
      fees: employee.fees || 0,
      userId,
      userName,
      userContact,
      userAddress,
      date,
      time: time || "",
      issue,
      status: "pending",
    });

    const savedBooking = await newBooking.save();
    res.status(201).json({ message: "Booking created successfully", booking: savedBooking });

  } catch (error) {
    console.error("Error creating booking:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ date: -1 });
    res.json(bookings);
  } catch (error) {
    console.error("Error fetching all bookings:", error);
    res.status(500).json({ message: "Server error" });
  }
};


exports.getEmployeeBookings = async (req, res) => {
  try {
    const employeeId = req.employee?.employeeId;
    if (!employeeId) return res.status(400).json({ message: "Invalid employee" });

    const bookings = await Booking.find({ employeeId }).sort({ date: -1 });
    res.json(bookings);
  } catch (error) {
    console.error("Error fetching employee bookings:", error);
    res.status(500).json({ message: "Server error" });
  }
};


exports.getBookingsByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const bookings = await Booking.find({ userId }).sort({ date: -1 });
    res.json(bookings);
  } catch (error) {
    console.error("Error fetching user bookings:", error);
    res.status(500).json({ message: "Server error" });
  }
};


exports.updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = status || booking.status;
    await booking.save();

    res.json({ message: "Booking status updated", booking });
  } catch (error) {
    console.error("Error updating booking status:", error);
    res.status(500).json({ message: "Server error" });
  }
};


exports.deleteBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findByIdAndDelete(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    res.json({ message: "Booking deleted successfully" });
  } catch (error) {
    console.error("Error deleting booking:", error);
    res.status(500).json({ message: "Server error" });
  }
};


exports.cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { reason, previousStatus } = req.body; 

    if (!reason) {
      return res.status(400).json({ message: "Cancellation reason is required" });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

  
    if (!["pending", "approved"].includes(booking.status)) {
      return res.status(400).json({
        message: `Cannot cancel booking with status "${booking.status}"`,
      });
    }

    
    booking.previousStatus = booking.status;
    booking.status = "cancelled";
    booking.cancellationReason = reason;

    await booking.save();

    res.status(200).json({ message: "Booking cancelled successfully", booking });
  } catch (error) {
    console.error("Cancel Booking Error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


exports.submitCompletion = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { amount } = req.body;

    if (!amount || amount <= 0)
      return res.status(400).json({ message: "Amount must be greater than 0" });

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    booking.amountReceivedByEmployee = amount;
    booking.status = "pending-user-confirm";
    booking.completionOTP = otp;
    booking.otpSubmitted = true;

    await booking.save();

    await Notification.create({
      userId: booking.userId,
      title: "Work marked as completed by employee",
      message: `Employee ${booking.employeeName} marked the work as done. Amount received: ₹${amount}. Share the OTP ${otp} with the employee to confirm.`,
      read: false,
      employeeId: booking.employeeId,
      link: `/bookings/${booking._id}`,
      linkText: "View Booking",
      completionOTP: otp,
      amount: amount,
    });

    res.status(200).json({
      message: "Amount submitted and user notified! OTP generated for verification.",
      booking,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.completeBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { otp } = req.body;
    const employeeId = req.employee.employeeId;

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.employeeId !== employeeId)
      return res.status(403).json({ message: "Unauthorized" });

    if (!booking.completionOTP) return res.status(400).json({ message: "OTP not generated yet" });
    if (!booking.userAmountVerified) return res.status(400).json({ message: "User has not verified amount yet!" });
    if (booking.completionOTP !== otp.toString()) return res.status(400).json({ message: "Invalid OTP" });

    booking.status = "completed";
    booking.completionStatus = "completed";
    await booking.save();

    return res.status(200).json({ message: "Booking marked as completed", booking });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};


exports.verifyUserAmount = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { amountPaid } = req.body;
    const userId = req.user.userId;

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.userId !== userId)
      return res.status(403).json({ message: "Unauthorized" });

    const paidAmount = Number(amountPaid);
    if (isNaN(paidAmount)) {
      return res.status(400).json({ message: "Invalid amount entered" });
    }

    if (booking.amountReceivedByEmployee !== paidAmount) {
      await Notification.create({
        userId: "admin",
        title: "Amount Mismatch",
        message: `Amount mismatch for booking ${booking._id}. User entered ₹${paidAmount}, expected ₹${booking.amountReceivedByEmployee}`,
        read: false,
        employeeId: booking.employeeId,
        link: `/bookings/${booking._id}`,
        linkText: "View Booking"
      });

      return res.status(400).json({
        message: `Amount mismatch! Expected ₹${booking.amountReceivedByEmployee}, got ₹${paidAmount}`
      });
    }

    booking.userAmountVerified = true;
    await booking.save();

    return res.status(200).json({ message: "Amount verified successfully!" });
  } catch (err) {
    console.error("Verify User Amount Error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};


exports.getPendingBookingsCount = async (req, res) => {
  try {
    const pendingCount = await Booking.countDocuments({ status: "pending" });
    res.status(200).json({ count: pendingCount });
  } catch (error) {
    console.error("Error fetching pending bookings count:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getEmployeeBookingHistory = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const works = await Booking.find({ employeeId, status: "completed" }).sort({ date: -1 });
    res.json(works);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
