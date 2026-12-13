const mongoose = require("mongoose");

// Schema Comment lồng trong mỗi Photo
const commentSchema = new mongoose.Schema({
  comment: String,
  date_time: { type: Date, default: Date.now },
  user_id: mongoose.Schema.Types.ObjectId,
});

// Schema Photo lưu thông tin ảnh và danh sách bình luận
const photoSchema = new mongoose.Schema({
  file_name: { type: String },
  date_time: { type: Date, default: Date.now },
  user_id: mongoose.Schema.Types.ObjectId,
  comments: [commentSchema],
});

const Photo = mongoose.models.Photos || mongoose.model("Photos", photoSchema);
module.exports = Photo;
