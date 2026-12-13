const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const SchemaInfo = require("../db/schemaInfo");
const { verifyToken } = require("../middleware/auth");
const {
  users: memUsers,
  photos: memPhotos,
  schemaInfo: memSchemaInfo,
  isDbConnected,
  newId,
} = require("../db/memoryStore");

const router = express.Router();

// Cấu hình multer lưu ảnh upload vào thư mục server/images với tên duy nhất
const imagesDir = path.join(__dirname, "../images");
fs.mkdirSync(imagesDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, imagesDir);
  },
  filename: function (req, file, cb) {
    const safeName = file.originalname.replace(/\s+/g, "_");
    cb(null, Date.now() + "-" + safeName);
  },
});
const upload = multer({ storage });

// GET /test/info - Endpoint công khai trả về thông tin SchemaInfo
router.get("/test/info", async (req, res) => {
  try {
    if (isDbConnected()) {
      const info = await SchemaInfo.findOne({}).lean();
      return res.status(200).json(info || memSchemaInfo);
    }
    return res.status(200).json(memSchemaInfo);
  } catch (err) {
    return res.status(500).send(err.message);
  }
});

// GET /photosOfUser/:id - Lấy danh sách ảnh kèm thông tin người bình luận (dùng plain JS object)
router.get("/photosOfUser/:id", verifyToken, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send("Invalid user id");
  }

  try {
    if (isDbConnected()) {
      const userExists = await User.findById(id).select("_id").lean();
      if (!userExists) {
        return res.status(400).send("User not found");
      }

      const [photos, allUsers] = await Promise.all([
        Photo.find({ user_id: id })
          .select("_id user_id comments file_name date_time")
          .lean(),
        User.find({}).select("_id first_name last_name").lean(),
      ]);

      const userMap = new Map(allUsers.map((u) => [u._id.toString(), u]));

      // Tạo plain JS object mới để đáp ứng đúng cấu trúc API của Frontend
      const result = photos.map((photo) => ({
        _id: photo._id,
        user_id: photo.user_id,
        file_name: photo.file_name,
        date_time: photo.date_time,
        comments: (photo.comments || []).map((c) => {
          const author = userMap.get(c.user_id ? c.user_id.toString() : "");
          return {
            _id: c._id,
            comment: c.comment,
            date_time: c.date_time,
            user: author
              ? {
                  _id: author._id,
                  first_name: author.first_name,
                  last_name: author.last_name,
                }
              : null,
          };
        }),
      }));

      return res.status(200).json(result);
    }

    // Fallback in-memory
    const userExists = memUsers.find((u) => u._id === id);
    if (!userExists) {
      return res.status(400).send("User not found");
    }
    const userMap = new Map(memUsers.map((u) => [u._id, u]));
    const result = memPhotos
      .filter((p) => p.user_id === id)
      .map((photo) => ({
        _id: photo._id,
        user_id: photo.user_id,
        file_name: photo.file_name,
        date_time: photo.date_time,
        comments: (photo.comments || []).map((c) => {
          const author = userMap.get(c.user_id);
          return {
            _id: c._id,
            comment: c.comment,
            date_time: c.date_time,
            user: author
              ? {
                  _id: author._id,
                  first_name: author.first_name,
                  last_name: author.last_name,
                }
              : null,
          };
        }),
      }));

    return res.status(200).json(result);
  } catch (err) {
    return res.status(400).send(err.message);
  }
});

// POST /commentsOfPhoto/:photo_id - Thêm bình luận mới vào ảnh (từ chối bình luận rỗng với mã 400)
router.post("/commentsOfPhoto/:photo_id", verifyToken, async (req, res) => {
  const { photo_id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(photo_id)) {
    return res.status(400).send("Invalid photo id");
  }

  const { comment } = req.body || {};
  if (!comment || typeof comment !== "string" || !comment.trim()) {
    return res.status(400).send("Comment cannot be empty");
  }

  const now = new Date();
  const cleanComment = comment.trim();

  try {
    if (isDbConnected()) {
      const photo = await Photo.findById(photo_id);
      if (!photo) {
        return res.status(400).send("Photo not found");
      }
      photo.comments.push({
        comment: cleanComment,
        date_time: now,
        user_id: req.user._id,
      });
      await photo.save();
      const added = photo.comments[photo.comments.length - 1];

      return res.status(200).json({
        _id: added._id,
        comment: added.comment,
        date_time: added.date_time,
        user: {
          _id: req.user._id,
          first_name: req.user.first_name,
          last_name: req.user.last_name,
        },
      });
    }

    // Fallback in-memory
    const photo = memPhotos.find((p) => p._id === photo_id);
    if (!photo) {
      return res.status(400).send("Photo not found");
    }
    const added = {
      _id: newId(),
      comment: cleanComment,
      date_time: now.toISOString(),
      user_id: req.user._id,
    };
    photo.comments.push(added);

    return res.status(200).json({
      _id: added._id,
      comment: added.comment,
      date_time: added.date_time,
      user: {
        _id: req.user._id,
        first_name: req.user.first_name,
        last_name: req.user.last_name,
      },
    });
  } catch (err) {
    return res.status(400).send(err.message);
  }
});

// POST /photos/new - Upload ảnh mới cho người dùng đang đăng nhập
router.post("/photos/new", verifyToken, upload.any(), async (req, res) => {
  const file = req.file || (req.files && req.files[0]);
  if (!file) {
    return res.status(400).send("No file uploaded");
  }

  try {
    if (isDbConnected()) {
      const created = await Photo.create({
        file_name: file.filename,
        date_time: new Date(),
        user_id: req.user._id,
        comments: [],
      });
      return res.status(200).json({
        _id: created._id,
        user_id: created.user_id,
        file_name: created.file_name,
        date_time: created.date_time,
        comments: [],
      });
    }

    // Fallback in-memory
    const created = {
      _id: newId(),
      user_id: req.user._id,
      file_name: file.filename,
      date_time: new Date().toISOString(),
      comments: [],
    };
    memPhotos.push(created);
    return res.status(200).json(created);
  } catch (err) {
    return res.status(400).send(err.message);
  }
});

module.exports = router;
