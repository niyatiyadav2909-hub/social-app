const express = require('express');
const Post = require('../models/Post');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

const router = express.Router();

// @route   GET /api/posts
// @desc    Get all posts (public feed) with pagination
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const totalPosts = await Post.countDocuments();
    const posts = await Post.find()
      .populate('author', 'username avatar') // Only fetch needed fields
      .sort({ createdAt: -1 }) // Newest first
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalPosts / limit),
        totalPosts,
        hasNextPage: page < Math.ceil(totalPosts / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch posts.' });
  }
});

// @route   POST /api/posts
// @desc    Create a new post
// @access  Private
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { text } = req.body;
    const imageUrl = req.file ? req.file.path : '';

    // Validate: at least text or image required
    if (!text && !imageUrl) {
      return res.status(400).json({
        success: false,
        message: 'Post must have text or an image.',
      });
    }

    const post = await Post.create({
      author: req.user._id,
      text: text || '',
      image: imageUrl,
    });

    // Populate author info before sending response
    await post.populate('author', 'username avatar');

    res.status(201).json({
      success: true,
      message: 'Post created!',
      post,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create post.' });
  }
});

// @route   DELETE /api/posts/:id
// @desc    Delete a post (only by owner)
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    // Only the author can delete
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this post.' });
    }

    await post.deleteOne();

    res.json({ success: true, message: 'Post deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete post.' });
  }
});

// @route   PUT /api/posts/:id/like
// @desc    Like or unlike a post (toggle)
// @access  Private
router.put('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const userId = req.user._id.toString();
    const alreadyLiked = post.likes.some((like) => like.user.toString() === userId);

    if (alreadyLiked) {
      // Unlike: remove from likes array
      post.likes = post.likes.filter((like) => like.user.toString() !== userId);
    } else {
      // Like: add to likes array with username
      post.likes.push({ user: req.user._id, username: req.user.username });
    }

    await post.save();

    res.json({
      success: true,
      likes: post.likes,
      likesCount: post.likes.length,
      liked: !alreadyLiked,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update like.' });
  }
});

// @route   POST /api/posts/:id/comment
// @desc    Add a comment to a post
// @access  Private
router.post('/:id/comment', protect, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Comment text is required.' });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const newComment = {
      user: req.user._id,
      username: req.user.username,
      text: text.trim(),
      createdAt: new Date(),
    };

    post.comments.push(newComment);
    await post.save();

    res.status(201).json({
      success: true,
      comment: post.comments[post.comments.length - 1],
      commentsCount: post.comments.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add comment.' });
  }
});

// @route   DELETE /api/posts/:postId/comment/:commentId
// @desc    Delete a comment (by commenter or post owner)
// @access  Private
router.delete('/:postId/comment/:commentId', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const comment = post.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found.' });
    }

    // Only comment author or post author can delete
    const isCommentOwner = comment.user.toString() === req.user._id.toString();
    const isPostOwner = post.author.toString() === req.user._id.toString();

    if (!isCommentOwner && !isPostOwner) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    comment.deleteOne();
    await post.save();

    res.json({ success: true, message: 'Comment deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete comment.' });
  }
});

module.exports = router;
