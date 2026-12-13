import React, { useState, useCallback } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import { Grid, Paper, Typography } from "@mui/material";
import "./App.css";

import TopBar from "./components/TopBar";
import UserList from "./components/UserList";
import UserDetail from "./components/UserDetail";
import UserPhotos from "./components/UserPhotos";
import LoginRegister from "./components/LoginRegister";
import ProtectedRoute from "./components/ProtectedRoute";

// Đọc lại thông tin đăng nhập từ localStorage để giữ nguyên phiên khi F5
function getSavedUser() {
  try {
    const token = localStorage.getItem("token");
    const raw = localStorage.getItem("user");
    if (token && raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    return null;
  }
  return null;
}

export default function App() {
  const [user, setUser] = useState(getSavedUser);
  const [contextTitle, setContextTitle] = useState("");
  const [photoRefreshKey, setPhotoRefreshKey] = useState(0);

  const handleContextChange = useCallback((title) => {
    setContextTitle(title);
  }, []);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    setUser(null);
    setContextTitle("");
  };

  const handlePhotoUploaded = () => {
    setPhotoRefreshKey((prev) => prev + 1);
  };

  return (
    <Router>
      <div>
        <TopBar
          user={user}
          contextTitle={contextTitle}
          onLogout={handleLogout}
          onPhotoUploaded={handlePhotoUploaded}
        />
        <div className="main-topbar-buffer" />
        <Grid container spacing={2} sx={{ px: 2 }}>
          <Grid item xs={12} sm={3}>
            <Paper className="main-grid-item">
              <UserList user={user} />
            </Paper>
          </Grid>
          <Grid item xs={12} sm={9}>
            <Paper className="main-grid-item">
              <Routes>
                <Route
                  path="/login"
                  element={
                    user ? (
                      <Navigate to={`/users/${user._id}`} replace />
                    ) : (
                      <LoginRegister onLogin={handleLogin} />
                    )
                  }
                />
                <Route
                  path="/users"
                  element={
                    <ProtectedRoute user={user}>
                      <Typography variant="body1">
                        Chọn một người dùng ở danh sách bên trái để xem chi tiết.
                      </Typography>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/users/:userId"
                  element={
                    <ProtectedRoute user={user}>
                      <UserDetail onContextChange={handleContextChange} />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/photos/:userId"
                  element={
                    <ProtectedRoute user={user}>
                      <UserPhotos
                        onContextChange={handleContextChange}
                        photoRefreshKey={photoRefreshKey}
                      />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="*"
                  element={
                    <Navigate to={user ? `/users/${user._id}` : "/login"} replace />
                  }
                />
              </Routes>
            </Paper>
          </Grid>
        </Grid>
      </div>
    </Router>
  );
}
