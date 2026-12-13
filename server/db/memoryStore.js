const mongoose = require("mongoose");
const models = require("../modelData/models");

// Khởi tạo dữ liệu dự phòng in-memory từ modelData/models.js khi chưa kết nối được MongoDB Atlas
const users = models.userListModel().map((u) => ({
  _id: u._id,
  first_name: u.first_name,
  last_name: u.last_name,
  location: u.location,
  description: u.description,
  occupation: u.occupation,
  login_name: u.last_name.toLowerCase(),
  password: "123",
}));

const photos = [];
for (const u of users) {
  const userPhotos = models.photoOfUserModel(u._id);
  for (const p of userPhotos) {
    photos.push({
      _id: p._id,
      user_id: p.user_id,
      file_name: p.file_name,
      date_time: p.date_time,
      comments: (p.comments || []).map((c) => ({
        _id: c._id,
        comment: c.comment,
        date_time: c.date_time,
        user_id: c.user._id,
      })),
    });
  }
}

const rawSchema = models.schemaInfo();
const schemaInfo = {
  _id: rawSchema._id,
  version: "1.0",
  load_date_time: rawSchema.load_date_time,
  __v: rawSchema.__v || 0,
};

// Kiểm tra kết nối Mongoose đã sẵn sàng hay chưa
function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

// Tạo ObjectId mới hợp lệ cho dữ liệu thêm trong bộ nhớ
function newId() {
  return new mongoose.Types.ObjectId().toString();
}

module.exports = {
  users,
  photos,
  schemaInfo,
  isDbConnected,
  newId,
};
