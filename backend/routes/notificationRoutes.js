const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");
const { verifyUserToken, verifyToken } = require("../middleware/authMiddleware");

// --- Notifications ---
router.get("/", verifyUserToken, notificationController.getUserNotifications);
router.put("/read/:id", verifyUserToken, notificationController.markAsRead);

router.post("/", verifyToken, notificationController.createNotification); // admin creates notifications
router.post("/confirm-completion/:bookingId", verifyUserToken, notificationController.userConfirmCompletion); // user confirms completion with OTP
router.post("/verify-amount/:bookingId", verifyUserToken, notificationController.verifyUserAmount);

module.exports = router;
