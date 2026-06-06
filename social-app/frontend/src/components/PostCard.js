import React, { useState } from 'react';
import {
  Box, Paper, Avatar, Typography, IconButton, Divider,
  TextField, Button, Collapse, List, ListItem,
  ListItemText, ListItemAvatar, Tooltip, Menu, MenuItem,
  Chip,
} from '@mui/material';
import {
  FavoriteBorder, Favorite, ChatBubbleOutline,
  MoreVert, Delete, Send,
} from '@mui/icons-material';
import { format } from 'timeago.js';
import { likePost, addComment, deletePost, deleteComment } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function PostCard({ post, onPostDeleted }) {
  const { user } = useAuth();
  const [likes, setLikes] = useState(post.likes || []);
  const [comments, setComments] = useState(post.comments || []);
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);

  const isLiked = user && likes.some((l) => l.username === user.username);
  const isOwner = user && post.author?._id === user.id;

  // ─── Like ────────────────────────────────────────────────────────────────
  const handleLike = async () => {
    if (!user) return toast.error('Log in to like posts');
    if (likeLoading) return;
    setLikeLoading(true);

    // Optimistic update
    const wasLiked = isLiked;
    if (wasLiked) {
      setLikes((prev) => prev.filter((l) => l.username !== user.username));
    } else {
      setLikes((prev) => [...prev, { user: user.id, username: user.username }]);
    }

    try {
      const res = await likePost(post._id);
      setLikes(res.data.likes);
    } catch {
      // Revert on error
      setLikes(post.likes);
      toast.error('Failed to update like');
    } finally {
      setLikeLoading(false);
    }
  };

  // ─── Comment ─────────────────────────────────────────────────────────────
  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Log in to comment');
    if (!commentText.trim() || commentLoading) return;

    setCommentLoading(true);
    try {
      const res = await addComment(post._id, commentText.trim());
      setComments((prev) => [...prev, res.data.comment]);
      setCommentText('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to comment');
    } finally {
      setCommentLoading(false);
    }
  };

  // ─── Delete Post ─────────────────────────────────────────────────────────
  const handleDeletePost = async () => {
    setMenuAnchor(null);
    try {
      await deletePost(post._id);
      onPostDeleted(post._id);
      toast.success('Post deleted');
    } catch {
      toast.error('Failed to delete post');
    }
  };

  // ─── Delete Comment ───────────────────────────────────────────────────────
  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment(post._id, commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  const authorInitial = post.author?.username?.charAt(0).toUpperCase() || '?';

  return (
    <Paper elevation={2} sx={{ borderRadius: 3, mb: 2, overflow: 'hidden' }}>
      {/* ─── Post Header ── */}
      <Box display="flex" alignItems="center" justifyContent="space-between" p={2} pb={1}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <Avatar sx={{ bgcolor: 'secondary.main', fontWeight: 700 }}>
            {authorInitial}
          </Avatar>
          <Box>
            <Typography fontWeight={700} variant="body1" lineHeight={1.2}>
              {post.author?.username || 'Unknown'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {format(post.createdAt)}
            </Typography>
          </Box>
        </Box>

        {isOwner && (
          <>
            <IconButton size="small" onClick={(e) => setMenuAnchor(e.currentTarget)}>
              <MoreVert />
            </IconButton>
            <Menu
              anchorEl={menuAnchor}
              open={Boolean(menuAnchor)}
              onClose={() => setMenuAnchor(null)}
            >
              <MenuItem onClick={handleDeletePost} sx={{ color: 'error.main' }}>
                <Delete fontSize="small" sx={{ mr: 1 }} />
                Delete Post
              </MenuItem>
            </Menu>
          </>
        )}
      </Box>

      {/* ─── Post Text ── */}
      {post.text && (
        <Typography variant="body1" px={2} pb={post.image ? 1 : 1.5} sx={{ wordBreak: 'break-word' }}>
          {post.text}
        </Typography>
      )}

      {/* ─── Post Image ── */}
      {post.image && (
        <Box
          component="img"
          src={post.image}
          alt="Post"
          sx={{
            width: '100%',
            maxHeight: 500,
            objectFit: 'cover',
            display: 'block',
            mt: post.text ? 0 : 0,
          }}
        />
      )}

      {/* ─── Stats Row ── */}
      <Box px={2} py={0.5} display="flex" gap={1}>
        {likes.length > 0 && (
          <Tooltip title={likes.map((l) => l.username).join(', ')}>
            <Chip
              icon={<Favorite sx={{ fontSize: 14, color: 'error.main' }} />}
              label={`${likes.length} ${likes.length === 1 ? 'like' : 'likes'}`}
              size="small"
              variant="outlined"
              sx={{ cursor: 'default', fontSize: 12 }}
            />
          </Tooltip>
        )}
        {comments.length > 0 && (
          <Chip
            label={`${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}`}
            size="small"
            variant="outlined"
            sx={{ cursor: 'pointer', fontSize: 12 }}
            onClick={() => setShowComments((v) => !v)}
          />
        )}
      </Box>

      <Divider />

      {/* ─── Action Buttons ── */}
      <Box display="flex" px={1}>
        <Button
          startIcon={isLiked ? <Favorite color="error" /> : <FavoriteBorder />}
          onClick={handleLike}
          sx={{ flex: 1, color: isLiked ? 'error.main' : 'text.secondary', fontWeight: 600 }}
          size="small"
        >
          Like
        </Button>
        <Button
          startIcon={<ChatBubbleOutline />}
          onClick={() => setShowComments((v) => !v)}
          sx={{ flex: 1, color: 'text.secondary', fontWeight: 600 }}
          size="small"
        >
          Comment
        </Button>
      </Box>

      {/* ─── Comments Section ── */}
      <Collapse in={showComments}>
        <Divider />
        <Box px={2} py={1.5}>
          {/* Comment Input */}
          {user && (
            <Box
              component="form"
              onSubmit={handleComment}
              display="flex"
              alignItems="center"
              gap={1}
              mb={1.5}
            >
              <Avatar sx={{ width: 32, height: 32, fontSize: 14, bgcolor: 'primary.main' }}>
                {user.username?.charAt(0).toUpperCase()}
              </Avatar>
              <TextField
                placeholder="Write a comment…"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                size="small"
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': { borderRadius: 5, bgcolor: 'grey.100' },
                }}
                inputProps={{ maxLength: 500 }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleComment(e);
                  }
                }}
              />
              <IconButton
                type="submit"
                color="primary"
                disabled={!commentText.trim() || commentLoading}
                size="small"
              >
                <Send />
              </IconButton>
            </Box>
          )}

          {/* Comments List */}
          {comments.length === 0 ? (
            <Typography variant="caption" color="text.secondary">
              No comments yet. Be the first!
            </Typography>
          ) : (
            <List disablePadding>
              {comments.map((comment) => {
                const canDelete =
                  user &&
                  (comment.username === user.username ||
                    post.author?._id === user.id);
                return (
                  <ListItem
                    key={comment._id}
                    alignItems="flex-start"
                    disableGutters
                    sx={{ py: 0.5 }}
                    secondaryAction={
                      canDelete && (
                        <IconButton
                          edge="end"
                          size="small"
                          onClick={() => handleDeleteComment(comment._id)}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      )
                    }
                  >
                    <ListItemAvatar sx={{ minWidth: 36 }}>
                      <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: 'secondary.main' }}>
                        {comment.username?.charAt(0).toUpperCase()}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box
                          sx={{
                            bgcolor: 'grey.100',
                            borderRadius: 2,
                            px: 1.5,
                            py: 0.75,
                            display: 'inline-block',
                            maxWidth: '90%',
                          }}
                        >
                          <Typography variant="caption" fontWeight={700} display="block">
                            {comment.username}
                          </Typography>
                          <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                            {comment.text}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Typography variant="caption" color="text.secondary" ml={1.5}>
                          {format(comment.createdAt)}
                        </Typography>
                      }
                    />
                  </ListItem>
                );
              })}
            </List>
          )}
        </Box>
      </Collapse>
    </Paper>
  );
}
