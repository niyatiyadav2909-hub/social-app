import React, { useState, useRef } from 'react';
import {
  Box, Paper, Avatar, TextField, Button, IconButton,
  Typography, Divider, CircularProgress,
} from '@mui/material';
import { Image, Close } from '@mui/icons-material';
import { createPost } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function CreatePost({ onPostCreated }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview('');
    fileRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!text.trim() && !image) {
      toast.error('Add some text or an image!');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      if (text.trim()) formData.append('text', text.trim());
      if (image) formData.append('image', image);

      const res = await createPost(formData);
      onPostCreated(res.data.post);
      setText('');
      removeImage();
      toast.success('Post shared! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post. Try again.');
    } finally {
      setLoading(false);
    }
  };

  // Get initials for avatar fallback
  const initials = user?.username?.charAt(0).toUpperCase() || '?';

  return (
    <Paper elevation={2} sx={{ p: 2, borderRadius: 3, mb: 3 }}>
      <Box display="flex" gap={1.5}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 44, height: 44, fontWeight: 700 }}>
          {initials}
        </Avatar>
        <Box flex={1}>
          <TextField
            placeholder={`What's on your mind, ${user?.username}?`}
            multiline
            minRows={2}
            maxRows={6}
            fullWidth
            variant="standard"
            value={text}
            onChange={(e) => setText(e.target.value)}
            inputProps={{ maxLength: 1000 }}
            InputProps={{ disableUnderline: false }}
          />

          {/* Image preview */}
          {imagePreview && (
            <Box mt={1.5} position="relative" display="inline-block">
              <img
                src={imagePreview}
                alt="Preview"
                style={{ maxWidth: '100%', maxHeight: 240, borderRadius: 8, display: 'block' }}
              />
              <IconButton
                size="small"
                onClick={removeImage}
                sx={{
                  position: 'absolute', top: 4, right: 4,
                  bgcolor: 'rgba(0,0,0,0.6)', color: 'white',
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
                }}
              >
                <Close fontSize="small" />
              </IconButton>
            </Box>
          )}

          <Divider sx={{ my: 1.5 }} />

          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box>
              <input
                type="file"
                accept="image/*"
                ref={fileRef}
                style={{ display: 'none' }}
                onChange={handleImageChange}
              />
              <IconButton
                onClick={() => fileRef.current.click()}
                color="primary"
                title="Add image"
              >
                <Image />
              </IconButton>
              {text.length > 800 && (
                <Typography variant="caption" color={text.length >= 1000 ? 'error' : 'text.secondary'} ml={1}>
                  {text.length}/1000
                </Typography>
              )}
            </Box>

            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading || (!text.trim() && !image)}
              sx={{ borderRadius: 5, px: 3, fontWeight: 700 }}
              size="small"
            >
              {loading ? <CircularProgress size={18} color="inherit" /> : 'Post'}
            </Button>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}
