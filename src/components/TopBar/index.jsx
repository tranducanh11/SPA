import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import fetchModel from "../../lib/fetchModelData";

// Thanh TopBar cố định: bên trái tên sinh viên, bên phải ngữ cảnh + điều khiển tài khoản
export default function TopBar({ user, contextTitle, onLogout, onPhotoUploaded }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [uploadError, setUploadError] = useState("");

  // Xử lý đăng xuất: gọi API /admin/logout rồi xóa token khỏi localStorage
  const handleLogout = async () => {
    try {
      await fetchModel("/admin/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout error:", err.message);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      onLogout();
      navigate("/login");
    }
  };

  // Xử lý upload ảnh mới bằng FormData lên POST /photos/new
  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setUploadError("");

    const formData = new FormData();
    formData.append("photo", file);

    try {
      await fetchModel("/photos/new", {
        method: "POST",
        body: formData,
      });
      e.target.value = "";
      if (onPhotoUploaded) {
        onPhotoUploaded();
      }
      navigate(`/photos/${user._id}`);
    } catch (err) {
      setUploadError(err.message || "Tải ảnh thất bại");
    }
  };

  return (
    <AppBar position="absolute">
      <Toolbar sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
        <Typography variant="h6" color="inherit" noWrap>
          Trần Đức Anh
        </Typography>

        {!user ? (
          <Typography variant="subtitle1" color="inherit">
            Please Login
          </Typography>
        ) : (
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {contextTitle && (
              <Typography variant="subtitle1" color="inherit">
                {contextTitle}
              </Typography>
            )}
            <Typography variant="subtitle1" color="inherit" sx={{ fontWeight: 600 }}>
              Hi {user.first_name}
            </Typography>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            <Button
              color="inherit"
              variant="outlined"
              size="small"
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
            >
              Add Photo
            </Button>
            <Button color="inherit" variant="outlined" size="small" onClick={handleLogout}>
              Logout
            </Button>
            {uploadError && (
              <Typography variant="caption" sx={{ color: "#ffeb3b" }}>
                {uploadError}
              </Typography>
            )}
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}
