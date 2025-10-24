const Employee = require("../models/Employee");
const Booking = require("../models/Booking"); // <-- Added Booking model
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = "my_super_secret_key";

const generateToken = (employee) => {
  return jwt.sign(
    {
      employeeId: employee.employeeId,
      name: employee.name,
      email: employee.email,
      jobs: employee.jobs,
      status: employee.status,
    },
    process.env.JWT_SECRET || "my_super_secret_key",
    { expiresIn: "30d" }
  );
};

exports.addEmployee = async (req, res) => {
  try {
    const {
      name,
      email,
      contactNumber,
      jobTitle,
      experience,
      skills,
      district,
      place,
      state,
      nation,
      address,
      locations,
      fee,
    } = req.body;

    if (!name || !jobTitle) {
      return res.status(400).json({ message: "Name and Job Title are required" });
    }

    const cleanName = name.split(" ")[0] || "EMP";
    const cleanJob = jobTitle.replace(/\s+/g, "") || "JOB";
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const empId = `${cleanName}-${cleanJob}-${randomNum}`;

    const employee = new Employee({
      employeeId: empId,
      name,
      email,
      phone: contactNumber,
      jobs: [jobTitle],
      experience,
      skills,
      district,
      place,
      state,
      nation,
      address,
      locations: locations ? locations.split(",") : [],
      fees: fee || 0,
      status: "inactive",
      password: null,
      availability: "available",
    });

    if (req.file) {
      employee.image = req.file.filename;
    }

    await employee.save();
    res.status(201).json({ message: "Employee added successfully", employee });
  } catch (err) {
    console.error("Add Employee Error:", err);
    res.status(500).json({ message: "Error adding employee", error: err.message });
  }
};


exports.getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


exports.getEmployeesByJob = async (req, res) => {
  try {
    const { job } = req.params;
    const employees = await Employee.find({
      jobs: job,
      status: "active"
    });
    res.status(200).json({ success: true, data: employees });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.status(200).json(employee);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


exports.getEmployeeByEmployeeId = async (req, res) => {
  try {
    const employee = await Employee.findOne({ employeeId: req.params.employeeId });
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.status(200).json(employee);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


exports.updateEmployeeById = async (req, res) => {
  try {
    const updateData = { ...req.body };

    if (req.file) updateData.image = req.file.filename;
    if (typeof updateData.availability === "boolean")
      updateData.availability = updateData.availability ? "available" : "unavailable";
    if (updateData.locations && typeof updateData.locations === "string")
      updateData.locations = updateData.locations.split(",");

    const employee = await Employee.findByIdAndUpdate(req.params.id, updateData, { new: true });

    if (!employee) return res.status(404).json({ message: "Employee not found" });

    res.status(200).json({ message: "Employee updated successfully", employee });
  } catch (err) {
    console.error("Update Employee Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


exports.deleteEmployeeByEmployeeId = async (req, res) => {
  try {
    const employee = await Employee.findOneAndDelete({ employeeId: req.params.employeeId });
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.status(200).json({ message: "Employee deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


exports.updateEmployeeStatusByEmployeeId = async (req, res) => {
  try {
    const { status } = req.body;
    const employee = await Employee.findOneAndUpdate(
      { employeeId: req.params.employeeId },
      { status },
      { new: true }
    );
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.status(200).json({ message: "Employee status updated successfully", employee });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


exports.employeeSignup = async (req, res) => {
  try {
    const { employeeId, password, confirmPassword } = req.body;

    if (!employeeId || !password || !confirmPassword)
      return res.status(400).json({ message: "All fields are required" });

    if (password !== confirmPassword)
      return res.status(400).json({ message: "Passwords do not match" });

    const existingEmployee = await Employee.findOne({ employeeId });
    if (!existingEmployee)
      return res.status(404).json({ message: "Employee not found. Wait for admin approval." });

    if (existingEmployee.password)
      return res.status(400).json({ message: "Employee already signed up" });

    const hashedPassword = await bcrypt.hash(password, 10);
    existingEmployee.password = hashedPassword;
    existingEmployee.status = "active";
    await existingEmployee.save();

    res.status(201).json({ message: "Signup successful", employee: existingEmployee });
  } catch (error) {
    console.error("Employee Signup Error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.employeeLogin = async (req, res) => {
  try {
    const { employeeId, password } = req.body;

    const employee = await Employee.findOne({ employeeId });
    if (!employee) return res.status(404).json({ message: "Invalid Employee ID or password" });

    const isMatch = await bcrypt.compare(password, employee.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid Employee ID or password" });


    const token = generateToken(employee);

    res.status(200).json({ message: "Login successful", token, employee });
  } catch (error) {
    console.error("Employee Login Error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


exports.activateEmployee = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const employee = await Employee.findOneAndUpdate(
      { employeeId },
      { active: true },
      { new: true }
    );
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.status(200).json({ message: "Employee account activated", employee });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get Employee Profile
exports.getEmployeeProfile = async (req, res) => {
  try {
    const employee = await Employee.findOne({ employeeId: req.params.employeeId });
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.status(200).json(employee);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update Employee Status by MongoDB ID
exports.updateEmployeeStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.status(200).json({ message: "Employee status updated successfully", employee });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get Bookings by Employee
exports.getBookingsByEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const bookings = await Booking.find({ employeeId }).sort({ createdAt: -1 });
    if (!bookings || bookings.length === 0) {
      return res.status(404).json({ message: "No bookings found for this employee" });
    }
    res.status(200).json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


// Update booking status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body; // status: "approved" or "rejected"

    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      { status },
      { new: true }
    );

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    res.status(200).json({ message: "Booking updated successfully", booking });
  } catch (error) {
    console.error("Error updating booking:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Delete a booking
exports.deleteBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findByIdAndDelete(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    res.status(200).json({ message: "Booking deleted successfully" });
  } catch (error) {
    console.error("Error deleting booking:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
