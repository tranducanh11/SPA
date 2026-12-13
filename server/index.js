const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const dbConnect = require("./db/dbConnect");
const AdminRouter = require("./routes/AdminRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

// Tự động khôi phục 12 ảnh mẫu nguyên vẹn từ seedImages.json (tránh lỗi hỏng byte nhị phân khi Save trên StackBlitz)
function ensureSeedImages() {
  try {
    const seedPath = path.join(__dirname, "db", "seedImages.json");
    if (!fs.existsSync(seedPath)) return;
    const imagesDir = path.join(__dirname, "images");
    fs.mkdirSync(imagesDir, { recursive: true });
    const seedMap = JSON.parse(fs.readFileSync(seedPath, "utf8"));
    for (const [name, b64] of Object.entries(seedMap)) {
      const target = path.join(imagesDir, name);
      const buf = Buffer.from(b64, "base64");
      let needsWrite = !fs.existsSync(target);
      if (!needsWrite && fs.statSync(target).size !== buf.length) {
        needsWrite = true;
      }
      if (needsWrite) {
        fs.writeFileSync(target, buf);
      }
    }
  } catch (err) {
    console.error("Failed to restore seed images:", err.message);
  }
}

ensureSeedImages();

const app = express();

// 1. Kết nối Database
dbConnect();

// 2. Thứ tự Middleware bắt buộc
app.use(cors());
app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "images")));

// 3. Gắn các Router
app.use("/admin", AdminRouter);
app.use("/user", UserRouter);
app.use("/", PhotoRouter);

const PORT = process.env.PORT || 8081;
const server = app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.log(`Port ${PORT} is already in use (Backend is already running).`);
  } else {
    console.error("Server error:", err.message);
  }
});
