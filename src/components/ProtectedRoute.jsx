import React from "react";
import { Navigate } from "react-router-dom";

// Chặn truy cập các route nội bộ khi người dùng chưa đăng nhập
export default function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
