const mongoose = require("mongoose");

// SchemaInfo lưu phiên bản dữ liệu của hệ thống
const schemaInfo = new mongoose.Schema({
  version: String,
  load_date_time: { type: Date, default: Date.now },
});

const SchemaInfo = mongoose.models.SchemaInfo || mongoose.model("SchemaInfo", schemaInfo);
module.exports = SchemaInfo;
