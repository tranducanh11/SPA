const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");
const { JWT_SECRET } = require("../middleware/auth");
const { users: memUsers, isDbConnected } = require("../db/memoryStore");

const router = express.Router();

// POST /admin/login - Đăng nhập bằng login_name và password, trả về thông tin user + JWT token
router.post("/login", async (req, res) => {
  try {
    const { login_name, password } = req.body || {};
    if (!login_name || !password) {
      return res.status(400).send("Vui lòng nhập đầy đủ login_name và password");
    }

    let user = null;
    if (isDbConnected()) {
      user = await User.findOne({ login_name: login_name.trim() }).lean();
    } else {
      user = memUsers.find((u) => u.login_name === login_name.trim());
    }

    if (!user || user.password !== password) {
      return res.status(400).send("Sai login_name hoặc mật khẩu");
    }

    const payload = {
      _id: user._id.toString(),
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "24h" });

    // Không trả về password trong response
    return res.status(200).json({
      _id: payload._id,
      first_name: payload.first_name,
      last_name: payload.last_name,
      login_name: payload.login_name,
      token,
    });
  } catch (err) {
    return res.status(400).send(err.message);
  }
});

// POST /admin/logout - Đăng xuất (trả 400 nếu chưa có người dùng đăng nhập)
router.post("/logout", (req, res) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(400).send("No user is currently logged in");
  }
  const token = authHeader.split(" ")[1];
  try {
    jwt.verify(token, JWT_SECRET);
    return res.status(200).json({ message: "Logged out" });
  } catch (err) {
    return res.status(400).send("Invalid or expired session");
  }
});

module.exports = router;
