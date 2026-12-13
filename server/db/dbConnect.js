const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

// Kết nối tới MongoDB Atlas; nếu bị chặn mạng/chưa cấu hình sẽ fallback sang dữ liệu in-memory
async function dbConnect() {
  try {
    await mongoose.connect(process.env.DB_URL, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("Successfully connected to MongoDB Atlas!");
  } catch (error) {
    console.error("MongoDB connection failed, falling back to in-memory data:", error.message);
  }
}

module.exports = dbConnect;
