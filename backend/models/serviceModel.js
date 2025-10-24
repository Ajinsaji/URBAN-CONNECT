
const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema({
  name: String,
  description: String,
  icon: String,
});

const Service = mongoose.model("service", serviceSchema);
module.exports = Service;
