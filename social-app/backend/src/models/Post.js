const mongoose = require('mongoose');

// Collection: "posts"
const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      maxlength: [1000, 'Post text must not exceed 1000 characters'],
      default: '',
    },
    image: {
      type: String, // Cloudinary URL
      default: '',
    },
    likes: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        username: { type: String }, // Store username for quick display
      },
    ],
    comments: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        username: { type: String }, // Store username for quick display
        text: {
          type: String,
          required: true,
          maxlength: [500, 'Comment must not exceed 500 characters'],
        },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
    // Validate that at least text or image is provided
    validator: function () {
      return this.text || this.image;
    },
  }
);

// Virtual for likes count
postSchema.virtual('likesCount').get(function () {
  return this.likes.length;
});

// Virtual for comments count
postSchema.virtual('commentsCount').get(function () {
  return this.comments.length;
});

// Custom validation: at least text or image required
postSchema.pre('validate', function (next) {
  if (!this.text && !this.image) {
    this.invalidate('text', 'Post must have either text or an image');
  }
  next();
});

module.exports = mongoose.model('Post', postSchema);
