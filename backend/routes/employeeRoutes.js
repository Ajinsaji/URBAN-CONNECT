const express = require("express");
const router = express.Router();
const employeeController = require("../controllers/employeeController");
const upload = require("../middleware/upload");
const { verifyToken, verifyEmployeeToken } = require("../middleware/authMiddleware");

router.post("/add", verifyToken, upload.single("image"), employeeController.addEmployee);
router.get("/", verifyToken, employeeController.getAllEmployees);
router.get("/job/:job", verifyToken, employeeController.getEmployeesByJob); 
router.get("/public/job/:job", employeeController.getEmployeesByJob); 
router.get("/id/:id",  employeeController.getEmployeeById);
router.get("/eid/:employeeId", verifyToken, employeeController.getEmployeeByEmployeeId);
router.put("/id/:id", verifyToken, upload.single("image"), employeeController.updateEmployeeById);
router.delete("/eid/:employeeId", verifyToken, employeeController.deleteEmployeeByEmployeeId);
router.put("/id/:id/status", verifyToken, employeeController.updateEmployeeStatus);
router.put("/eid/:employeeId/status", verifyEmployeeToken, employeeController.updateEmployeeStatusByEmployeeId);
router.put("/activate", verifyToken, employeeController.activateEmployee);
router.post("/signup", employeeController.employeeSignup);
router.post("/login", employeeController.employeeLogin);
router.get("/profile/:employeeId", verifyEmployeeToken, employeeController.getEmployeeProfile);

router.get("/employee/:employeeId", verifyEmployeeToken, employeeController.getBookingsByEmployee);

module.exports = router;
