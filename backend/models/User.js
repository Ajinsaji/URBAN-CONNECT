const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  userId: { type: String, unique: true },

  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  phone: String,
  nationality: String,
  role: { type: String, enum: ["User", "Admin"], default: "User" },
  banned: { type: Boolean, default: false },

 
  profileImage: { type: String, default: "" },

  joinRequestStatus: { 
    type: String, 
    enum: ["Pending", "Approved", "Rejected"], 
    default: "Pending" 
  },

  notifications: [
    {
      message: String,
      date: { type: Date, default: Date.now },
      read: { type: Boolean, default: false }
    }
  ]
});

userSchema.pre("save", async function (next) {
  if (!this.userId) {
    const firstThree = this.phone ? this.phone.substring(0, 3) : "000";
    const lastThree = this.phone ? this.phone.substring(this.phone.length - 3) : "000";

    let baseUserId = `${this.name.toLowerCase()}_${firstThree}_${lastThree}`;
    let userId = baseUserId;
    let exists = true;

    while (exists) {
      const randomDigits = Math.floor(100 + Math.random() * 900); 
      userId = `${baseUserId}_${randomDigits}`;

      const existingUser = await mongoose.models.User.findOne({ userId });
      if (!existingUser) {
        exists = false;
      }
    }

    this.userId = userId;
  }
  next();
});

const User = mongoose.models.User || mongoose.model("User", userSchema);

module.exports = User;
