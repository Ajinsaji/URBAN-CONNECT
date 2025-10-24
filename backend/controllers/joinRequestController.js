const JoinRequest = require("../models/joinRequest");
const Employee = require("../models/Employee");
const Notification = require("../models/Notification");


const generateEmployeeId = (name, job) => {
  const cleanName = name.replace(/\s+/g, "").toUpperCase();
  const cleanJob = job.replace(/\s+/g, "").toUpperCase();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${cleanName}_${cleanJob}_${randomNum}`;
};


exports.createJoinRequest = async (req, res) => {
  try {
    const {
      userId,
      name,
      email,
      contactNumber,
      job,
      jobTitle,
      experience,
      district,
      place,
      skills,
      state,
      address,
      locations,
      fee,
      rating,
      location,
    } = req.body;

    const file = req.file;
    const imagePath = file ? file.filename : null;

    const joinRequest = new JoinRequest({
      userId,
      name,
      email,
      contactNumber,
      job,
      jobTitle,
      experience,
      district,
      place,
      state,
      address,
      locations: locations
        ? Array.isArray(locations)
          ? locations
          : [locations]
        : [],
      skills: skills
        ? Array.isArray(skills)
          ? skills
          : skills.split(",")
        : [],
      fee: fee ? Number(fee) : undefined,
      rating: rating ? Number(rating) : 0,
      location,
      image: imagePath,
    });

    await joinRequest.save();
    res.status(201).json(joinRequest);
  } catch (error) {
    console.error("Error creating join request:", error);
    res.status(500).json({ message: "Failed to create join request" });
  }
};


exports.getAllJoinRequests = async (req, res) => {
  try {
    const requests = await JoinRequest.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    console.error("Error fetching join requests:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


exports.getJoinRequestById = async (req, res) => {
  try {
    const request = await JoinRequest.findById(req.params.id);
    if (!request)
      return res
        .status(404)
        .json({ success: false, message: "Join request not found" });

    res.status(200).json({ success: true, data: request });
  } catch (error) {
    console.error("Error fetching join request:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


exports.updateJoinRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const joinRequest = await JoinRequest.findById(id);
    if (!joinRequest) {
      return res.status(404).json({ message: "Join request not found" });
    }

    joinRequest.status = status;
    await joinRequest.save();

    if (status === "approved") {
     
      const employeeId = generateEmployeeId(
        joinRequest.name,
        joinRequest.job || "NA"
      );

 
      const employee = new Employee({
        employeeId,
        name: joinRequest.name,
        phone: joinRequest.contactNumber,
        email: joinRequest.email,
        jobs: joinRequest.job ? [joinRequest.job] : [],
        jobTitle: joinRequest.jobTitle || "",
        experience: joinRequest.experience || "",
        district: joinRequest.district || "",
        place: joinRequest.place || "",
        skills: Array.isArray(joinRequest.skills)
          ? joinRequest.skills
          : joinRequest.skills?.split(",") || [],
        rating: joinRequest.rating || 0,
        locations: joinRequest.locations || [],
        fee: joinRequest.fee || 0,
        location: joinRequest.location || "",
        image: joinRequest.image || null,
        state: joinRequest.state || "",
        address: joinRequest.address || "",
        status: "inactive", 
      });

      await employee.save();

     
      const notificationMessage = `Hi ${joinRequest.name}, your application for this job was approved by our team. Your Employee ID is ${employeeId}. Click to login.`;

      const notification = new Notification({
        userId: joinRequest.userId,
        title: "Application Approved",
        message: notificationMessage,
        read: false,
        employeeId,
        link: "/emp-login",
        linkText: "Login Now",
      });

      await notification.save();
    }

    res.json(joinRequest);
  } catch (error) {
    console.error("Error updating join request status:", error);
    res.status(500).json({ message: "Failed to update status" });
  }
};


exports.deleteJoinRequest = async (req, res) => {
  try {
    const deleted = await JoinRequest.findByIdAndDelete(req.params.id);
    if (!deleted)
      return res
        .status(404)
        .json({ success: false, message: "Join request not found" });

    res
      .status(200)
      .json({ success: true, message: "Join request deleted successfully!" });
  } catch (error) {
    console.error("Error deleting join request:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


exports.getPendingJoinRequests = async (req, res) => {
  try {
    const pendingRequests = await JoinRequest.find({ status: "pending" }).sort({
      createdAt: -1,
    });


    const filteredRequests = [];
    for (const reqItem of pendingRequests) {
      const existingEmp = await Employee.findOne({
        email: reqItem.email,
        status: "active",
      });
      if (!existingEmp) {
        filteredRequests.push(reqItem);
      }
    }

    res.status(200).json({ success: true, data: filteredRequests });
  } catch (error) {
    console.error("Error fetching pending join requests:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};




exports.getPendingCount = async (req, res) => {
  try {
    const count = await JoinRequest.countDocuments({ status: "pending" });
    res.status(200).json({ success: true, count });
  } catch (error) {
    console.error("Error fetching pending count:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};



exports.getApprovedJoinRequests = async (req, res) => {
  try {
    const approvedRequests = await JoinRequest.find({ status: "approved" }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: approvedRequests });
  } catch (error) {
    console.error("Error fetching approved join requests:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
