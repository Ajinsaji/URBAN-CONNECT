const express = require("express");
const router = express.Router();
const joinController = require("../controllers/joinRequestController");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "_" + file.originalname);
  },
});
const upload = multer({ storage: storage });


router.post("/", upload.single("image"), joinController.createJoinRequest);

router.get("/all", joinController.getAllJoinRequests);
router.get("/pending/all", joinController.getPendingJoinRequests);
router.get("/approved/all", joinController.getApprovedJoinRequests);

router.get("/pending/count", joinController.getPendingCount);

router.put("/status/:id", joinController.updateJoinRequestStatus);
router.delete("/:id", joinController.deleteJoinRequest);
router.get("/:id", joinController.getJoinRequestById);

module.exports = router;
