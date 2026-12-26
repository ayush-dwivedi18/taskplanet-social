const mongoose = require('mongoose');

/**
 * Embedded subdocument for likes.
 * Keeping likes embedded inside `posts` guarantees:
 *   1. The database uses ONLY two collections (`users` and `posts`).
 *   2. Each like directly saves the `username` of the person who liked.
 */
const likeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

/**
 * Embedded subdocument for comments.
 * Directly stores `username`, comment `text`, and `createdAt` inside the post document.
 */
const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: [true, 'Comment text cannot be empty'],
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

/**
 * Post schema — stored strictly in the `posts` collection.
 * Both `text` and `image` are optional individually, with validation requiring at least one.
 */
const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      trim: true,
      maxlength: [1000, 'Post text cannot exceed 1000 characters'],
      default: '',
    },
    // Stores either a validated http(s) URL or a compressed base64 data URI
    // (works reliably on Render's ephemeral filesystem without extra collections).
    image: {
      type: String,
      trim: true,
      default: '',
    },
    likes: {
      type: [likeSchema],
      default: [],
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
  },
  {
    collection: 'posts',
    timestamps: true,
  }
);

// Compound index for fast cursor-based pagination (newest first, tie-broken by _id)
postSchema.index({ createdAt: -1, _id: -1 });
// Index to speed up "Liked posts" and user profile lookups
postSchema.index({ 'likes.user': 1, createdAt: -1 });

// Enforce that at least one of `text` or `image` is present before saving (no-next style for Mongoose 9+)
postSchema.pre('validate', function ensurePostHasContent() {
  const hasText = Boolean(this.text && this.text.trim().length > 0);
  const hasImage = Boolean(this.image && this.image.trim().length > 0);
  if (!hasText && !hasImage) {
    this.invalidate('content', 'A post must include text, an image, or both.');
  }
});

module.exports = mongoose.model('Post', postSchema);
