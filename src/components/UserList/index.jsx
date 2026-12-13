import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Divider, List, ListItemButton, ListItemText, Typography } from "@mui/material";
import fetchModel from "../../lib/fetchModelData";

// Danh sách người dùng ở thanh bên trái (ẩn khi chưa đăng nhập)
export default function UserList({ user }) {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setUsers([]);
      return;
    }
    let active = true;
    fetchModel("/user/list")
      .then((data) => {
        if (active) {
          setUsers(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) {
    return <div />;
  }

  return (
    <div>
      <Typography variant="h6" sx={{ px: 1, pb: 1 }}>
        Users
      </Typography>
      {error && (
        <Typography variant="body2" color="error" sx={{ px: 1 }}>
          {error}
        </Typography>
      )}
      <List component="nav" dense>
        {users.map((item) => (
          <React.Fragment key={item._id}>
            <ListItemButton component={Link} to={`/users/${item._id}`}>
              <ListItemText primary={`${item.first_name} ${item.last_name}`} />
            </ListItemButton>
            <Divider />
          </React.Fragment>
        ))}
      </List>
    </div>
  );
}
