const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "secret123";

// Middleware xác thực JWT cho các API cần đăng nhập
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    return res.status(401).send("Unauthorized: No token provided");
  }
  const token = authHeader.split(" ")[1]; // Định dạng "Bearer <token>"
  if (!token) {
    return res.status(401).send("Unauthorized: Invalid token format");
  }
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).send("Unauthorized: Invalid token");
    }
    req.user = decoded; // Lưu { _id, login_name, first_name, last_name }
    next();
  });
}

module.exports = { verifyToken, JWT_SECRET };
