import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Typography, Button, Box } from "@mui/material";
import fetchModel from "../../lib/fetchModelData";

// Trang hiển thị thông tin chi tiết của một người dùng
export default function UserDetail({ onContextChange }) {
  const { userId } = useParams();
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setError("");
    fetchModel(`/user/${userId}`)
      .then((data) => {
        if (!active) return;
        setDetail(data);
        if (onContextChange) {
          onContextChange(`${data.first_name} ${data.last_name}`);
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [userId, onContextChange]);

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }
  if (!detail) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Box sx={{ p: 1 }}>
      <Typography variant="h4" gutterBottom>
        {detail.first_name} {detail.last_name}
      </Typography>
      <Typography variant="body1" gutterBottom>
        <strong>Location:</strong> {detail.location || "N/A"}
      </Typography>
      <Typography variant="body1" gutterBottom>
        <strong>Occupation:</strong> {detail.occupation || "N/A"}
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>Description:</strong> {detail.description || "N/A"}
      </Typography>
      <Button variant="contained" component={Link} to={`/photos/${detail._id}`}>
        View Photos
      </Button>
    </Box>
  );
}
