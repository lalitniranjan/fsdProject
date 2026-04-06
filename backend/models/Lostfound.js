const mongoose = require("mongoose");

const lostFoundSchema = new mongoose.Schema({
  title: String,
  description: String,
  type: String,
  location: String,
  contact: String,
  image: String,

  userEmail: {
  type: String,
  required: true
},   // 🔥 OWNER
  status: { type: String, default: "active" } // active / resolved
}, { timestamps: true });



module.exports = mongoose.model("LostFound", lostFoundSchema);