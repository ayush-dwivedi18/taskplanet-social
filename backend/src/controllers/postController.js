const mongoose = require('mongoose');
const Post = require('../models/Post');
const User = require('../models/User');
const { serializePost } = require('../utils/serializePost');
const { validateImageInput, escapeRegex } = require('../utils/validation');

/**
 * Encodes a stable composite pagination cursor from a post's createdAt timestamp and _id.
 */
function encodeCursor(post) {
  const payload = JSON.stringify({
    createdAt: new Date(post.createdAt).toISOString(),
    id: post._id.toString(),
  });
  return Buffer.from(payload, 'utf8').toString('base64url');
}

/**
 * Decodes and validates a cursor string. Returns null if malformed.
 */
function decodeCursor(cursorStr) {
  if (!cursorStr || typeof cursorStr !== 'string') return null;
  try {
    const parsed = JSON.parse(Buffer.from(cursorStr, 'base64url').toString('utf8'));
    const date = new Date(parsed.createdAt);
    if (Number.isNaN(date.getTime()) || !mongoose.isValidObjectId(parsed.id)) {
      return null;
    }
    return { createdAt: date, id: new mongoose.Types.ObjectId(parsed.id) };
  } catch {
    return null;
  }
}

/**
 * GET /api/posts
 * Returns paginated public feed posts with optional filters & search.
 * Query params:
 *   - filter: 'all' | 'popular' | 'media' | 'mine' | 'liked'
 *   - search: keyword matched safely against post text or username
 *   - author: exact username filter (case-insensitive)
 *   - limit: items per page (default 10, min 1, max 30)
 *   - cursor: base64url composite cursor for chronological feeds (O(log N) stable pagination)
 *   - page: 1-based page number for 'popular' feed sorting
 */
async function getPosts(req, res, next) {
  try {
    const filter = String(req.query.filter || 'all').toLowerCase();
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    const author = typeof req.query.author === 'string' ? req.query.author.trim().slice(0, 24) : '';
    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 30) : 10;
    const viewerId = req.user ? req.user._id : null;

    // Build shared MongoDB match predicate
    const matchConditions = [];

    if (filter === 'media') {
      matchConditions.push({ image: { $exists: true, $ne: '' } });
    } else if (filter === 'mine') {
      if (!viewerId) {
        return res.status(401).json({
          success: false,
          message: 'Please log in to view your posts.',
        });
      }
      matchConditions.push({ author: viewerId });
    } else if (filter === 'liked') {
      if (!viewerId) {
        return res.status(401).json({
          success: false,
          message: 'Please log in to view posts you liked.',
        });
      }
      matchConditions.push({ 'likes.user': viewerId });
    }

    if (author) {
      matchConditions.push({
        username: new RegExp(`^${escapeRegex(author)}$`, 'i'),
      });
    }

    if (search) {
      const safeRegex = new RegExp(escapeRegex(search), 'i');
      matchConditions.push({
        $or: [{ text: safeRegex }, { username: safeRegex }],
      });
    }

    const baseQuery = matchConditions.length > 0 ? { $and: matchConditions } : {};

    // Mode 1: Page-based aggregation for "Most Liked" (popular) sorting
    if (filter === 'popular') {
      const parsedPage = Number.parseInt(req.query.page, 10);
      const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
      const skip = (page - 1) * limit;

      const [result] = await Post.aggregate([
        { $match: baseQuery },
        {
          $addFields: {
            likesCount: { $size: { $ifNull: ['$likes', []] } },
          },
        },
        { $sort: { likesCount: -1, createdAt: -1, _id: -1 } },
        {
          $facet: {
            docs: [{ $skip: skip }, { $limit: limit }],
            totalCount: [{ $count: 'count' }],
          },
        },
      ]);

      const docs = result?.docs || [];
      const total = result?.totalCount?.[0]?.count || 0;
      const totalPages = Math.max(Math.ceil(total / limit), 1);

      return res.status(200).json({
        success: true,
        posts: docs.map((doc) => serializePost(doc, viewerId)),
        pagination: {
          mode: 'page',
          limit,
          total,
          page,
          totalPages,
          hasMore: page < totalPages,
          nextCursor: null,
        },
      });
    }

    // Mode 2: Efficient cursor-based pagination for chronological feeds (zero duplicates/skips)
    const cursor = decodeCursor(req.query.cursor);
    const paginatedConditions = [...matchConditions];
    if (cursor) {
      paginatedConditions.push({
        $or: [
          { createdAt: { $lt: cursor.createdAt } },
          { createdAt: cursor.createdAt, _id: { $lt: cursor.id } },
        ],
      });
    }

    const paginatedQuery = paginatedConditions.length > 0 ? { $and: paginatedConditions } : {};

    // Fetch limit + 1 documents to know accurately whether more pages exist
    const [docs, total] = await Promise.all([
      Post.find(paginatedQuery)
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .lean(),
      Post.countDocuments(baseQuery),
    ]);

    const hasMore = docs.length > limit;
    const pageDocs = hasMore ? docs.slice(0, limit) : docs;
    const nextCursor = hasMore && pageDocs.length > 0 ? encodeCursor(pageDocs[pageDocs.length - 1]) : null;

    return res.status(200).json({
      success: true,
      posts: pageDocs.map((doc) => serializePost(doc, viewerId)),
      pagination: {
        mode: 'cursor',
        limit,
        total,
        hasMore,
        nextCursor,
        page: null,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/posts/stats
 * Aggregates lightweight community statistics directly from the `users` and `posts` collections.
 */
async function getStats(_req, res, next) {
  try {
    const [totalUsers, postMetrics, topContributors] = await Promise.all([
      User.countDocuments(),
      Post.aggregate([
        {
          $group: {
            _id: null,
            totalPosts: { $sum: 1 },
            totalLikes: { $sum: { $size: { $ifNull: ['$likes', []] } } },
            totalComments: { $sum: { $size: { $ifNull: ['$comments', []] } } },
          },
        },
      ]),
      Post.aggregate([
        {
          $group: {
            _id: '$username',
            postsCount: { $sum: 1 },
            likesReceived: { $sum: { $size: { $ifNull: ['$likes', []] } } },
          },
        },
        { $sort: { likesReceived: -1, postsCount: -1, _id: 1 } },
        { $limit: 5 },
        {
          $project: {
            _id: 0,
            username: '$_id',
            postsCount: 1,
            likesReceived: 1,
          },
        },
      ]),
    ]);

    const summary = postMetrics[0] || { totalPosts: 0, totalLikes: 0, totalComments: 0 };

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalPosts: summary.totalPosts,
        totalLikes: summary.totalLikes,
        totalComments: summary.totalComments,
        topContributors,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/posts/:id
 * Returns a single post by ID.
 */
async function getPostById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid post ID.' });
    }

    const post = await Post.findById(req.params.id).lean();
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    return res.status(200).json({
      success: true,
      post: serializePost(post, req.user ? req.user._id : null),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/posts
 * Creates a post with text, image (file upload, data URI, or URL), or both.
 * Neither field is mandatory individually; at least one must be provided.
 */
async function createPost(req, res, next) {
  try {
    const rawText = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (rawText.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Post text cannot exceed 1000 characters.',
      });
    }

    let finalImage = '';
    if (req.file) {
      // Uploaded multipart file → convert to base64 data URI stored inside `posts` doc
      const base64Data = req.file.buffer.toString('base64');
      finalImage = `data:${req.file.mimetype};base64,${base64Data}`;
    } else if (req.body.image !== undefined && req.body.image !== null) {
      const check = validateImageInput(req.body.image);
      if (!check.valid) {
        return res.status(400).json({ success: false, message: check.error });
      }
      finalImage = check.value;
    }

    if (!rawText && !finalImage) {
      return res.status(400).json({
        success: false,
        message: 'Please add some text, an image, or both before posting.',
      });
    }

    const post = await Post.create({
      author: req.user._id,
      username: req.user.username,
      text: rawText,
      image: finalImage,
      likes: [],
      comments: [],
    });

    return res.status(201).json({
      success: true,
      message: 'Post published successfully.',
      post: serializePost(post, req.user._id),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/posts/:id
 * Deletes a post owned by the authenticated user.
 */
async function deletePost(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid post ID.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own posts.',
      });
    }

    await post.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Post deleted.',
      deletedId: req.params.id,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/posts/:id/like
 * Atomically toggles the authenticated user's like on a post.
 * Stores the liking user's `username` directly inside `post.likes[]`.
 */
async function toggleLike(req, res, next) {
  try {
    const postId = req.params.id;
    if (!mongoose.isValidObjectId(postId)) {
      return res.status(400).json({ success: false, message: 'Invalid post ID.' });
    }

    const userId = req.user._id;
    const username = req.user.username;

    // Step 1: Attempt to add a like atomically ONLY if user hasn't already liked
    let updatedPost = await Post.findOneAndUpdate(
      { _id: postId, 'likes.user': { $ne: userId } },
      {
        $push: {
          likes: {
            user: userId,
            username,
            createdAt: new Date(),
          },
        },
      },
      { returnDocument: 'after' }
    ).lean();

    let liked = true;

    // Step 2: If no document matched, either the user already liked (so unlike) or post doesn't exist
    if (!updatedPost) {
      updatedPost = await Post.findOneAndUpdate(
        { _id: postId, 'likes.user': userId },
        {
          $pull: {
            likes: { user: userId },
          },
        },
        { returnDocument: 'after' }
      ).lean();
      liked = false;
    }

    if (!updatedPost) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const serialized = serializePost(updatedPost, userId);

    return res.status(200).json({
      success: true,
      liked,
      likesCount: serialized.likesCount,
      likedBy: serialized.likedBy,
      post: serialized,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/posts/:id/comments
 * Appends a comment (including commenter's `username`) to a post.
 */
async function addComment(req, res, next) {
  try {
    const postId = req.params.id;
    if (!mongoose.isValidObjectId(postId)) {
      return res.status(400).json({ success: false, message: 'Invalid post ID.' });
    }

    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Comment text cannot be empty.',
      });
    }
    if (text.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Comment cannot exceed 500 characters.',
      });
    }

    const newComment = {
      _id: new mongoose.Types.ObjectId(),
      user: req.user._id,
      username: req.user.username,
      text,
      createdAt: new Date(),
    };

    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      { $push: { comments: newComment } },
      { returnDocument: 'after', runValidators: true }
    ).lean();

    if (!updatedPost) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const serialized = serializePost(updatedPost, req.user._id);
    const createdComment = serialized.comments.find((c) => c.id === newComment._id.toString()) || null;

    return res.status(201).json({
      success: true,
      message: 'Comment added.',
      comment: createdComment,
      commentsCount: serialized.commentsCount,
      post: serialized,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/posts/:id/comments/:commentId
 * Deletes a comment if requested by the comment author or the post author.
 */
async function deleteComment(req, res, next) {
  try {
    const { id: postId, commentId } = req.params;
    if (!mongoose.isValidObjectId(postId) || !mongoose.isValidObjectId(commentId)) {
      return res.status(400).json({ success: false, message: 'Invalid post or comment ID.' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const comment = post.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found.' });
    }

    const viewerId = req.user._id.toString();
    const isCommentAuthor = comment.user.toString() === viewerId;
    const isPostAuthor = post.author.toString() === viewerId;

    if (!isCommentAuthor && !isPostAuthor) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own comments.',
      });
    }

    comment.deleteOne();
    await post.save();

    const serialized = serializePost(post, req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Comment deleted.',
      post: serialized,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getPosts,
  getStats,
  getPostById,
  createPost,
  deletePost,
  toggleLike,
  addComment,
  deleteComment,
};
