const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const { verifyToken } = require("../middleware/auth");
const { users: memUsers, isDbConnected, newId } = require("../db/memoryStore");

const router = express.Router();

// POST /user - Đăng ký tài khoản mới (công khai)
router.post("/", async (req, res) => {
  try {
    const {
      login_name,
      password,
      first_name,
      last_name,
      location = "",
      description = "",
      occupation = "",
    } = req.body || {};

    if (!login_name || typeof login_name !== "string" || !login_name.trim()) {
      return res.status(400).send("login_name không được để trống");
    }
    if (!password || typeof password !== "string" || !password.trim()) {
      return res.status(400).send("password không được để trống");
    }
    if (!first_name || typeof first_name !== "string" || !first_name.trim()) {
      return res.status(400).send("first_name không được để trống");
    }
    if (!last_name || typeof last_name !== "string" || !last_name.trim()) {
      return res.status(400).send("last_name không được để trống");
    }

    const cleanLogin = login_name.trim();

    if (isDbConnected()) {
      const existing = await User.findOne({ login_name: cleanLogin }).lean();
      if (existing) {
        return res.status(400).send("login_name đã tồn tại");
      }
      const created = await User.create({
        login_name: cleanLogin,
        password,
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        location,
        description,
        occupation,
      });
      return res.status(200).json({
        _id: created._id,
        login_name: created.login_name,
        first_name: created.first_name,
        last_name: created.last_name,
      });
    }

    if (memUsers.some((u) => u.login_name === cleanLogin)) {
      return res.status(400).send("login_name đã tồn tại");
    }
    const created = {
      _id: newId(),
      login_name: cleanLogin,
      password,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location,
      description,
      occupation,
    };
    memUsers.push(created);
    return res.status(200).json({
      _id: created._id,
      login_name: created.login_name,
      first_name: created.first_name,
      last_name: created.last_name,
    });
  } catch (err) {
    return res.status(400).send(err.message);
  }
});

// GET /user/list - Lấy danh sách user cho thanh điều hướng bên trái (đặt trước /:id)
router.get("/list", verifyToken, async (req, res) => {
  try {
    if (isDbConnected()) {
      const list = await User.find({}).select("_id first_name last_name").lean();
      return res.status(200).json(list);
    }
    const list = memUsers.map((u) => ({
      _id: u._id,
      first_name: u.first_name,
      last_name: u.last_name,
    }));
    return res.status(200).json(list);
  } catch (err) {
    return res.status(500).send(err.message);
  }
});

// GET /user/:id - Lấy chi tiết thông tin một user (trả 400 nếu sai id)
router.get("/:id", verifyToken, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send("Invalid user id");
  }
  try {
    if (isDbConnected()) {
      const user = await User.findById(id)
        .select("_id first_name last_name location description occupation")
        .lean();
      if (!user) {
        return res.status(400).send("User not found");
      }
      return res.status(200).json(user);
    }

    const found = memUsers.find((u) => u._id === id);
    if (!found) {
      return res.status(400).send("User not found");
    }
    return res.status(200).json({
      _id: found._id,
      first_name: found.first_name,
      last_name: found.last_name,
      location: found.location,
      description: found.description,
      occupation: found.occupation,
    });
  } catch (err) {
    return res.status(400).send("Invalid user id");
  }
});

module.exports = router;
