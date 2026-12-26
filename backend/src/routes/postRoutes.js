const express = require('express');
const {
  getPosts,
  getStats,
  getPostById,
  createPost,
  deletePost,
  toggleLike,
  addComment,
  deleteComment,
} = require('../controllers/postController');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { optionalImageUpload } = require('../middleware/upload');

const router = express.Router();

// Public feed & stats (optionalAuth attaches user context for `isLiked` when logged in)
router.get('/stats', getStats);
router.get('/', optionalAuth, getPosts);
router.get('/:id', optionalAuth, getPostById);

// Authenticated actions
router.post('/', requireAuth, optionalImageUpload, createPost);
router.delete('/:id', requireAuth, deletePost);
router.post('/:id/like', requireAuth, toggleLike);
router.post('/:id/comments', requireAuth, addComment);
router.delete('/:id/comments/:commentId', requireAuth, deleteComment);

module.exports = router;
