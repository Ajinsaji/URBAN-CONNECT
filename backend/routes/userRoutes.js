const express = require("express");
const router = express.Router();
const { verifyUserToken } = require("../middleware/authMiddleware");
const { getUserProfile, uploadProfileImage, signup, loginUser, getAllUsers, getUserByUserId, banUser, unbanUser } = require("../controllers/userController");

const upload = require("../middleware/upload");


router.post("/signup", signup);
router.post("/login", loginUser);

router.get("/profile", verifyUserToken, getUserProfile);
router.put("/profile/upload", verifyUserToken, upload.single("profileImage"), uploadProfileImage);


router.get("/", getAllUsers);
router.get("/:userId", getUserByUserId);
router.put("/ban/:id", banUser);
router.put("/unban/:id", unbanUser);

module.exports = router;
