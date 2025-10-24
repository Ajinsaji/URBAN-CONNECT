const express = require("express");
const router = express.Router();
const serviceController = require("../controllers/serviceController");


router.get("/", serviceController.getAllServices);
router.post("/add", serviceController.addService);

module.exports = router;
