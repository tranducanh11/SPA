import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Grid, Paper, Typography, TextField, Button, Box } from "@mui/material";
import fetchModel from "../../lib/fetchModelData";

const INITIAL_REG = {
  login_name: "",
  password: "",
  confirmPassword: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

// Màn hình Đăng nhập và Đăng ký tài khoản mới
export default function LoginRegister({ onLogin }) {
  const navigate = useNavigate();

  // State đăng nhập
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // State đăng ký
  const [regForm, setRegForm] = useState(INITIAL_REG);
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    try {
      const data = await fetchModel("/admin/login", {
        method: "POST",
        body: JSON.stringify({
          login_name: loginName,
          password: loginPassword,
        }),
      });
      localStorage.setItem("token", data.token);
      const userInfo = {
        _id: data._id,
        first_name: data.first_name,
        last_name: data.last_name,
        login_name: data.login_name,
      };
      localStorage.setItem("user", JSON.stringify(userInfo));
      onLogin(userInfo);
      navigate(`/users/${data._id}`);
    } catch (err) {
      setLoginError(err.message || "Đăng nhập thất bại");
    }
  };

  const handleRegChange = (field) => (e) => {
    setRegForm({ ...regForm, [field]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");

    // Kiểm tra 2 ô mật khẩu trùng khớp trước khi gọi API
    if (regForm.password !== regForm.confirmPassword) {
      setRegError("Mật khẩu xác nhận không khớp với mật khẩu đã nhập.");
      return;
    }

    try {
      await fetchModel("/user", {
        method: "POST",
        body: JSON.stringify({
          login_name: regForm.login_name,
          password: regForm.password,
          first_name: regForm.first_name,
          last_name: regForm.last_name,
          location: regForm.location,
          description: regForm.description,
          occupation: regForm.occupation,
        }),
      });
      setRegSuccess("Đăng ký tài khoản thành công! Bạn có thể đăng nhập ngay.");
      setRegForm(INITIAL_REG);
    } catch (err) {
      setRegError(err.message || "Đăng ký thất bại");
    }
  };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={5}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom>
            Login
          </Typography>
          <Box component="form" onSubmit={handleLogin} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField
              label="Login Name"
              size="small"
              value={loginName}
              onChange={(e) => setLoginName(e.target.value)}
              required
            />
            <TextField
              label="Password"
              type="password"
              size="small"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
            />
            <Button type="submit" variant="contained">
              Login
            </Button>
            {loginError && (
              <Typography variant="body2" color="error">
                {loginError}
              </Typography>
            )}
          </Box>
        </Paper>
      </Grid>

      <Grid item xs={12} md={7}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom>
            Register
          </Typography>
          <Box component="form" onSubmit={handleRegister} sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            <TextField
              label="Login Name"
              size="small"
              value={regForm.login_name}
              onChange={handleRegChange("login_name")}
              required
            />
            <TextField
              label="Password"
              type="password"
              size="small"
              value={regForm.password}
              onChange={handleRegChange("password")}
              required
            />
            <TextField
              label="Confirm Password"
              type="password"
              size="small"
              value={regForm.confirmPassword}
              onChange={handleRegChange("confirmPassword")}
              required
            />
            <TextField
              label="First Name"
              size="small"
              value={regForm.first_name}
              onChange={handleRegChange("first_name")}
              required
            />
            <TextField
              label="Last Name"
              size="small"
              value={regForm.last_name}
              onChange={handleRegChange("last_name")}
              required
            />
            <TextField
              label="Location"
              size="small"
              value={regForm.location}
              onChange={handleRegChange("location")}
            />
            <TextField
              label="Occupation"
              size="small"
              value={regForm.occupation}
              onChange={handleRegChange("occupation")}
            />
            <TextField
              label="Description"
              size="small"
              multiline
              rows={2}
              value={regForm.description}
              onChange={handleRegChange("description")}
            />
            <Button type="submit" variant="contained" color="secondary" sx={{ mt: 1 }}>
              Register Me
            </Button>
            {regError && (
              <Typography variant="body2" color="error">
                {regError}
              </Typography>
            )}
            {regSuccess && (
              <Typography variant="body2" sx={{ color: "green" }}>
                {regSuccess}
              </Typography>
            )}
          </Box>
        </Paper>
      </Grid>
    </Grid>
  );
}
