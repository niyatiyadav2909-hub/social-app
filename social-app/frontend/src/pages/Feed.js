import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Container, Typography, CircularProgress,
  Button, Alert,
} from '@mui/material';
import { getPosts } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import Navbar from '../components/Navbar';

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPosts = useCallback(async (pageNum = 1, append = false) => {
    try {
      const res = await getPosts(pageNum);
      if (append) {
        setPosts((prev) => [...prev, ...res.data.posts]);
      } else {
        setPosts(res.data.posts);
      }
      setPagination(res.data.pagination);
    } catch {
      setError('Failed to load posts. Please refresh.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(1);
  }, [fetchPosts]);

  const handleLoadMore = async () => {
    if (!pagination?.hasNextPage || loadingMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    setLoadingMore(true);
    await fetchPosts(nextPage, true);
  };

  // When a new post is created, prepend it to the feed
  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  // When a post is deleted, remove it from feed
  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.100' }}>
      <Navbar />

      <Container maxWidth="sm" sx={{ pt: 3, pb: 6 }}>
        {/* Create Post (only for logged-in users) */}
        {user && <CreatePost onPostCreated={handlePostCreated} />}

        {/* Feed Header */}
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Typography variant="h6" fontWeight={700}>
            Recent Posts
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {pagination ? `${pagination.totalPosts} posts` : ''}
          </Typography>
        </Box>

        {/* Loading */}
        {loading && (
          <Box display="flex" justifyContent="center" py={6}>
            <CircularProgress />
          </Box>
        )}

        {/* Error */}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {/* Empty State */}
        {!loading && posts.length === 0 && (
          <Box textAlign="center" py={8}>
            <Typography variant="h5" mb={1}>✨</Typography>
            <Typography variant="h6" fontWeight={600}>No posts yet</Typography>
            <Typography variant="body2" color="text.secondary">
              {user ? 'Be the first to post something!' : 'Log in to start posting.'}
            </Typography>
          </Box>
        )}

        {/* Posts List */}
        {posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            onPostDeleted={handlePostDeleted}
          />
        ))}

        {/* Load More */}
        {pagination?.hasNextPage && (
          <Box textAlign="center" mt={2}>
            <Button
              variant="outlined"
              onClick={handleLoadMore}
              disabled={loadingMore}
              sx={{ borderRadius: 5, px: 4 }}
            >
              {loadingMore ? <CircularProgress size={20} /> : 'Load More'}
            </Button>
          </Box>
        )}
      </Container>
    </Box>
  );
}
