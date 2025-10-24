const Notification = require("../models/Notification");
const Booking = require("../models/Booking");

// Create a notification
exports.createNotification = async (req, res) => {
  try {
    const { userId, title, message, link, linkText, completionOTP, amount, employeeId } = req.body;

    const notification = await Notification.create({
      userId,
      title,
      message,
      read: false,
      link: link || null,
      linkText: linkText || null,
      completionOTP: completionOTP || null,
      amount: amount || null,
      employeeId: employeeId || null,
    });

    res.status(201).json({ success: true, data: notification });
  } catch (err) {
    console.error("Error creating notification:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get notifications for logged-in user
exports.getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.userId;
    const notifications = await Notification.find({ userId }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: notifications });
  } catch (err) {
    console.error("Error fetching notifications:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};


exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const notification = await Notification.findById(id);
    if (!notification) return res.status(404).json({ success: false, message: "Notification not found" });
    if (notification.userId !== userId) return res.status(403).json({ success: false, message: "Unauthorized" });

    notification.read = true;
    await notification.save();
    return res.status(200).json({ success: true, message: "Notification marked as read" });
  } catch (err) {
    console.error("Error marking as read:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.userConfirmCompletion = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { otp, amountPaid } = req.body;
    const userId = req.user.userId;

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const notification = await Notification.findOne({
      userId,
      link: `/bookings/${bookingId}`,
    });

    if (!notification) return res.status(404).json({ message: "Notification not found" });

    
    if (notification.completionOTP !== otp) return res.status(400).json({ message: "Invalid OTP" });
    if (notification.amount !== Number(amountPaid)) {
      return res.status(400).json({
        message: `Amount mismatch! Expected ${notification.amount}, got ${amountPaid}`,
      });
    }

    booking.status = "verified";
    booking.completionStatus = "completed";
    booking.amountPaidByUser = amountPaid;
    await booking.save();

    notification.read = true;
    await notification.save();

    return res.status(200).json({ message: "Work confirmed successfully!" });
  } catch (err) {
    console.error(err);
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

    if (booking.amountReceivedByEmployee !== amountPaid) {
      booking.completionStatus = "discrepancy"; // mark discrepancy
      await booking.save();

      // Notify admin/employee about mismatch
      await Notification.create({
        userId: "admin",
        title: "Amount Mismatch",
        message: `Amount mismatch for booking ${booking._id}. Employee entered ₹${booking.amountReceivedByEmployee}, user entered ₹${amountPaid}`,
        read: false,
        employeeId: booking.employeeId,
        link: `/bookings/${booking._id}`,
        linkText: "Resolve Discrepancy"
      });

      return res.status(400).json({
        message: `Amount mismatch! Employee entered ₹${booking.amountReceivedByEmployee}, you entered ₹${amountPaid}`,
      });
    }

    booking.userAmountVerified = true;
    booking.completionStatus = "pending"; // OK now
    await booking.save();

    return res.status(200).json({ message: "Amount verified successfully!" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};
