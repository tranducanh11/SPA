import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Box, Typography, Paper, Divider, TextField, Button } from "@mui/material";
import fetchModel from "../../lib/fetchModelData";

// Trang hiển thị toàn bộ ảnh của một người dùng kèm bình luận và ô thêm bình luận mới
export default function UserPhotos({ onContextChange, photoRefreshKey }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commentInputs, setCommentInputs] = useState({});
  const [commentErrors, setCommentErrors] = useState({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    Promise.all([fetchModel(`/user/${userId}`), fetchModel(`/photosOfUser/${userId}`)])
      .then(([owner, photoList]) => {
        if (!active) return;
        if (onContextChange) {
          onContextChange(`Photos of ${owner.first_name} ${owner.last_name}`);
        }
        setPhotos(photoList);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId, photoRefreshKey, onContextChange]);

  // Gửi bình luận mới và cập nhật giao diện ngay lập tức không cần F5
  const handleAddComment = async (photoId) => {
    const text = (commentInputs[photoId] || "").trim();
    if (!text) {
      setCommentErrors((prev) => ({
        ...prev,
        [photoId]: "Vui lòng nhập nội dung bình luận.",
      }));
      return;
    }

    setCommentErrors((prev) => ({ ...prev, [photoId]: "" }));
    try {
      const newComment = await fetchModel(`/commentsOfPhoto/${photoId}`, {
        method: "POST",
        body: JSON.stringify({ comment: text }),
      });

      setPhotos((prevPhotos) =>
        prevPhotos.map((p) =>
          p._id === photoId
            ? { ...p, comments: [...(p.comments || []), newComment] }
            : p
        )
      );
      setCommentInputs((prev) => ({ ...prev, [photoId]: "" }));
    } catch (err) {
      setCommentErrors((prev) => ({ ...prev, [photoId]: err.message }));
    }
  };

  if (loading) {
    return <Typography>Loading...</Typography>;
  }
  if (error) {
    return <Typography color="error">{error}</Typography>;
  }
  if (photos.length === 0) {
    return <Typography>Người dùng này chưa có bức ảnh nào.</Typography>;
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {photos.map((photo) => (
        <Paper key={photo._id} variant="outlined" sx={{ p: 2 }}>
          <Box sx={{ mb: 1 }}>
            <img
              src={`/images/${photo.file_name}`}
              alt={photo.file_name}
              style={{ maxWidth: "100%", maxHeight: 420, borderRadius: 6 }}
            />
          </Box>
          <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
            Ngày đăng: {new Date(photo.date_time).toLocaleString()}
          </Typography>

          <Divider sx={{ my: 1.5 }} />
          <Typography variant="subtitle2" gutterBottom>
            Comments ({(photo.comments || []).length})
          </Typography>

          {(photo.comments || []).map((c) => (
            <Box key={c._id} sx={{ mb: 1.5, pl: 1.5, borderLeft: "3px solid #e0e0e0" }}>
              <Typography variant="body2">
                {c.user ? (
                  <Link to={`/users/${c.user._id}`} style={{ fontWeight: 600 }}>
                    {c.user.first_name} {c.user.last_name}
                  </Link>
                ) : (
                  <strong>Unknown</strong>
                )}{" "}
                <Typography component="span" variant="caption" color="text.secondary">
                  ({new Date(c.date_time).toLocaleString()})
                </Typography>
              </Typography>
              <Typography variant="body2">{c.comment}</Typography>
            </Box>
          ))}

          {/* Ô nhập bình luận mới cho ảnh */}
          <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
            <TextField
              size="small"
              fullWidth
              placeholder="Viết bình luận..."
              value={commentInputs[photo._id] || ""}
              onChange={(e) =>
                setCommentInputs((prev) => ({ ...prev, [photo._id]: e.target.value }))
              }
            />
            <Button variant="contained" size="small" onClick={() => handleAddComment(photo._id)}>
              Gửi
            </Button>
          </Box>
          {commentErrors[photo._id] && (
            <Typography variant="caption" color="error" sx={{ mt: 0.5, display: "block" }}>
              {commentErrors[photo._id]}
            </Typography>
          )}
        </Paper>
      ))}
    </Box>
  );
}
