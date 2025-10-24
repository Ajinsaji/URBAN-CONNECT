const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const JWT_SECRET = "my_super_secret_key";


exports.signup = async (req, res) => {
  const { name, email, password, phone, nationality } = req.body;

  try {
   
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

   
    const firstThree = phone ? phone.substring(0, 3) : "000";
    const lastThree = phone ? phone.substring(phone.length - 3) : "000";

    let baseUserId = `${name.toLowerCase()}_${firstThree}_${lastThree}`;
    let userId = baseUserId;

    let exists = true;
    while (exists) {
      const randomDigits = Math.floor(100 + Math.random() * 900);
      userId = `${baseUserId}_${randomDigits}`;
      const existingUser = await User.findOne({ userId });
      if (!existingUser) exists = false;
    }

  
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      nationality,
      userId,
    });

    await newUser.save();

    res.status(201).json({
      message: "Signup successful",
      user: {
        _id: newUser._id,
        userId: newUser.userId,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        nationality: newUser.nationality,
        role: newUser.role,
      },
    });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.loginUser = async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const { password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user.userId, role: user.role },
      JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        userId: user.userId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        nationality: user.nationality,
        banned: user.banned || false,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}, "-password");
    res.status(200).json(users);
  } catch (err) {
    console.error("Get users error:", err);
    res.status(500).json({ message: "Server error fetching users" });
  }
};


exports.banUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { banned: true },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: `User ${user.name} banned successfully`, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.unbanUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { banned: false },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: `User ${user.name} unbanned successfully`, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.getUserByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findOne({ userId }, "-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (err) {
    console.error("Get user error:", err);
    res.status(500).json({ message: "Server error" });
  }
};



exports.getUserProfile = async (req, res) => {
  try {
    if (!req.user) return res.status(404).json({ message: "User not found" });

    const profileImageURL = req.user.profileImage
      ? `http://localhost:5000/uploads/${req.user.profileImage}`
      : null;

    res.status(200).json({
      _id: req.user._id,
      userId: req.user.userId,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      nationality: req.user.nationality,
      role: req.user.role,
      banned: req.user.banned || false,
      profileImage: profileImageURL,
    });
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage: req.file.filename }, 
      { new: true }
    );

    
    const profileImageURL = `http://localhost:5000/uploads/${req.file.filename}`;

    res.status(200).json({ message: "Profile image updated", profileImage: profileImageURL });
  } catch (err) {
    console.error("Profile image upload error:", err);
    res.status(500).json({ message: "Error uploading profile image" });
  }
};
