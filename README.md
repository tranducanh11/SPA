# Photo Sharing SPA (MERN Stack)

Ứng dụng chia sẻ ảnh hoàn chỉnh xây dựng theo kiến trúc **Single Page Application (MERN Stack)**.

## Công nghệ sử dụng
- **Frontend (`/src`):** React 18, Vite, React Router v6, Material-UI (MUI v5)
- **Backend (`/server`):** Node.js, ExpressJS, Mongoose, JWT Authentication, Multer
- **Database:** MongoDB Atlas (kèm cơ chế In-Memory Fallback tự động)

## Tính năng chính
- Đăng ký tài khoản mới (`Register Me`) và Đăng nhập / Đăng xuất bảo mật bằng **JWT**.
- Bảo vệ toàn bộ route Frontend (`ProtectedRoute`) và API Backend (`401 Unauthorized`).
- Xem danh sách người dùng, thông tin chi tiết từng người dùng và bộ sưu tập ảnh.
- Bình luận trực tiếp dưới từng bức ảnh (cập nhật giao diện tức thì không cần F5).
- Tải ảnh mới lên hệ thống (`Add Photo`) bằng `FormData` + `multer`.

## Hướng dẫn cài đặt & Chạy dự án

### 1. Cấu hình biến môi trường
Tạo file `server/.env` dựa theo mẫu `server/.env.example`:
```env
DB_URL=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/photo_sharing?retryWrites=true&w=majority
JWT_SECRET=secret123
PORT=8081
```

### 2. Cài đặt & Nạp dữ liệu mẫu vào MongoDB
```bash
cd server
npm install
node ./db/dbLoad.js
```

### 3. Khởi chạy ứng dụng
- **Terminal 1 (Backend - cổng 8081):**
  ```bash
  cd server
  npm start
  ```
- **Terminal 2 (Frontend - cổng 5173):**
  ```bash
  npm install
  npm run dev
  ```

## Tài khoản đăng nhập mẫu
- **Login Name:** `malcolm` | `ripley` | `took` | `kenobi` | `ludgate` | `ousterhout`
- **Password chung:** `123`