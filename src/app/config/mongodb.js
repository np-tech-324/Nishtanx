const mongoose = require("mongoose");

function DBConnect() {
  mongoose.connect("mongodb://localhost:27017/chatii")
    .then(() => {
      console.log("✅ Database connected");
    })
    .catch((err) => {
      console.error("❌ Database connection error:", err.message);
    });
}

module.exports = { DBConnect };
