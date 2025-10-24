const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");
const {
  verifyUserToken,
  verifyEmployeeToken,
  verifyAdminOrEmployee,
} = require("../middleware/authMiddleware");

router.get("/", verifyAdminOrEmployee, bookingController.getAllBookings);

router.put(
  "/cancel/:bookingId",
  verifyUserToken,
  bookingController.cancelBooking
);

router.put(
  "/:bookingId/status",
  verifyAdminOrEmployee,
  bookingController.updateBookingStatus
);
router.delete(
  "/:bookingId",
  verifyAdminOrEmployee,
  bookingController.deleteBooking
);

router.get(
  "/employee",
  verifyEmployeeToken,
  bookingController.getEmployeeBookings
);
router.put(
  "/:bookingId/submit-completion",
  verifyEmployeeToken,
  bookingController.submitCompletion
);
router.put(
  "/:bookingId/complete",
  verifyEmployeeToken,
  bookingController.completeBooking
);
router.get(
  "/employee/:employeeId/history",
  bookingController.getEmployeeBookingHistory
);

router.get(
  "/user/:userId",
  verifyUserToken,
  bookingController.getBookingsByUser
);
router.post("/", verifyUserToken, bookingController.createBooking);

router.get(
  "/pending/count",
  verifyAdminOrEmployee,
  bookingController.getPendingBookingsCount
);

module.exports = router;
