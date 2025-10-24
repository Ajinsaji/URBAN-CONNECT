const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Employee = require("../models/Employee");

const JWT_SECRET = "my_super_secret_key";

// ✅ Admin only
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization header missing" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (!decoded.role || decoded.role.toLowerCase() !== "admin") {
      return res.status(403).json({ message: "Forbidden: Admins only" });
    }

    req.tokenData = decoded;
    req.role = "admin";
    next();
  } catch (err) {
    console.error("Token error:", err.message);
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

// ✅ Employee only
const verifyEmployeeToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization header missing" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    let employee;
    if (decoded.employeeId) {
      employee = await Employee.findOne({ employeeId: decoded.employeeId });
    } else if (decoded._id) {
      employee = await Employee.findById(decoded._id);
    }

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    req.employee = employee;
    req.role = "employee";
    next();
  } catch (err) {
    console.error("Employee JWT error:", err.message);
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

// ✅ User only
const verifyUserToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization header missing" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findOne({ userId: decoded.userId });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    req.user = user;
    req.role = "user";
    next();
  } catch (err) {
    console.error("User JWT error:", err.message);
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

// ✅ Admin or Employee
const verifyAdminOrEmployee = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization header missing" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.role && decoded.role.toLowerCase() === "admin") {
      req.tokenData = decoded;
      req.role = "admin";
      return next();
    }

    let employee;
    if (decoded.employeeId) {
      employee = await Employee.findOne({ employeeId: decoded.employeeId });
    } else if (decoded._id) {
      employee = await Employee.findById(decoded._id);
    }

    if (employee) {
      req.employee = employee;
      req.role = "employee";
      return next();
    }

    return res.status(403).json({ message: "Forbidden: Admin or Employee only" });
  } catch (err) {
    console.error("AdminOrEmployee JWT error:", err.message);
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

// ✅ Cleaner version of allowAdminOrEmployee
const allowAdminOrEmployee = async (req, res, next) => {
  try {
    await verifyAdminOrEmployee(req, res, next);
  } catch {
    return res.status(403).json({ message: "Unauthorized" });
  }
};

module.exports = {
  verifyToken,
  verifyEmployeeToken,
  verifyUserToken,
  verifyAdminOrEmployee,
  allowAdminOrEmployee,
};
