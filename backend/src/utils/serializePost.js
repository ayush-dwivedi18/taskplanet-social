/**
 * Transforms a Mongoose Post document (or lean object) into a clean API payload.
 * Computes derived counts, liked-by username list, and viewer-specific `isLiked`.
 */
function serializePost(postDoc, currentUserId = null) {
  const likes = Array.isArray(postDoc.likes) ? postDoc.likes : [];
  const comments = Array.isArray(postDoc.comments) ? postDoc.comments : [];
  const viewerIdStr = currentUserId ? currentUserId.toString() : null;

  const formattedLikes = likes.map((like) => ({
    userId: like.user ? like.user.toString() : '',
    username: like.username,
    createdAt: like.createdAt,
  }));

  const formattedComments = comments.map((comment) => ({
    id: comment._id ? comment._id.toString() : '',
    userId: comment.user ? comment.user.toString() : '',
    username: comment.username,
    text: comment.text,
    createdAt: comment.createdAt,
  }));

  return {
    id: postDoc._id.toString(),
    authorId: postDoc.author ? postDoc.author.toString() : '',
    username: postDoc.username,
    text: postDoc.text || '',
    image: postDoc.image || '',
    likes: formattedLikes,
    likedBy: formattedLikes.map((like) => like.username),
    likesCount: formattedLikes.length,
    isLiked: viewerIdStr ? formattedLikes.some((like) => like.userId === viewerIdStr) : false,
    comments: formattedComments,
    commentsCount: formattedComments.length,
    createdAt: postDoc.createdAt,
    updatedAt: postDoc.updatedAt,
  };
}

module.exports = { serializePost };
