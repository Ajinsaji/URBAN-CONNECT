const Service = require("../models/serviceModel");

exports.getAllServices = async (req, res) => {
  try {
    const services = await Service.find();
    res.json(services);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch services" });
  }
};


exports.addService = async (req, res) => {
  const { name, description, icon } = req.body;
  try {
    const newService = new Service({ name, description, icon });
    await newService.save();
    res.status(201).json({ message: "Service added successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to add service" });
  }
};
