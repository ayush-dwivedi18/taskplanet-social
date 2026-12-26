import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addCommentRequest,
  createPostRequest,
  deleteCommentRequest,
  deletePostRequest,
  fetchPostsRequest,
  fetchStatsRequest,
  toggleLikeRequest,
} from '../api/postApi';
import { getErrorMessage } from '../api/client';

const PAGE_LIMIT = 8;

/**
 * Manages a paginated social feed with:
 *   - Cursor-based pagination for chronological feeds (Latest, Photos, My Posts, Liked)
 *   - Page-based pagination for "Most Liked" (Popular) feed
 *   - Instant optimistic UI updates for likes and comments with safe rollback on failure
 */
export function usePostsFeed({ filter = 'all', search = '', author = '', user = null, onNotify }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    mode: 'cursor',
    total: 0,
    hasMore: false,
    nextCursor: null,
    page: 1,
    totalPages: 1,
  });
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalLikes: 0,
    totalComments: 0,
    topContributors: [],
  });
  const [statsLoading, setStatsLoading] = useState(true);

  const requestIdRef = useRef(0);
  const likeInFlightRef = useRef(new Set());
  const postsRef = useRef(posts);
  postsRef.current = posts;

  const loadStats = useCallback(async () => {
    try {
      const data = await fetchStatsRequest();
      if (data?.stats) {
        setStats(data.stats);
      }
    } catch {
      // Non-critical sidebar metrics fail silently
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadInitial = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setError('');

    try {
      const data = await fetchPostsRequest({
        filter,
        search,
        author,
        page: 1,
        cursor: null,
        limit: PAGE_LIMIT,
      });

      if (reqId !== requestIdRef.current) return;
      setPosts(data.posts || []);
      setPagination(
        data.pagination || {
          mode: filter === 'popular' ? 'page' : 'cursor',
          total: data.posts?.length || 0,
          hasMore: false,
          nextCursor: null,
          page: 1,
          totalPages: 1,
        }
      );
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      setError(getErrorMessage(err, 'Could not load posts.'));
      setPosts([]);
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [filter, search, author]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial, user?.id]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !pagination.hasMore) return;
    const reqId = requestIdRef.current;
    setLoadingMore(true);

    try {
      const nextPage = (pagination.page || 1) + 1;
      const data = await fetchPostsRequest({
        filter,
        search,
        author,
        page: nextPage,
        cursor: pagination.nextCursor,
        limit: PAGE_LIMIT,
      });

      if (reqId !== requestIdRef.current) return;

      // Deduplicate by post ID in case new posts arrived between pagination calls
      setPosts((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const additions = (data.posts || []).filter((p) => !seen.has(p.id));
        return [...prev, ...additions];
      });
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (err) {
      if (onNotify) onNotify(getErrorMessage(err, 'Failed to load more posts.'), 'error');
    } finally {
      if (reqId === requestIdRef.current) {
        setLoadingMore(false);
      }
    }
  }, [loading, loadingMore, pagination, filter, search, author, onNotify]);

  const createPost = useCallback(
    async ({ text, image }) => {
      const data = await createPostRequest({ text, image });
      const created = data.post;

      // Prepend immediately when viewing a feed where the new post belongs
      const matchesMedia = filter !== 'media' || Boolean(created.image);
      const matchesLiked = filter !== 'liked';
      const matchesSearch =
        !search ||
        created.text.toLowerCase().includes(search.toLowerCase()) ||
        created.username.toLowerCase().includes(search.toLowerCase());
      const matchesAuthor = !author || created.username.toLowerCase() === author.toLowerCase();

      if (matchesMedia && matchesLiked && matchesSearch && matchesAuthor) {
        setPosts((prev) => [created, ...prev]);
        setPagination((prev) => ({ ...prev, total: (prev.total || 0) + 1 }));
      }
      loadStats();
      return created;
    },
    [filter, search, author, loadStats]
  );

  const deletePost = useCallback(
    async (postId) => {
      const snapshot = posts;
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      setPagination((prev) => ({ ...prev, total: Math.max((prev.total || 1) - 1, 0) }));

      try {
        await deletePostRequest(postId);
        loadStats();
        if (onNotify) onNotify('Post deleted.', 'success');
      } catch (err) {
        setPosts(snapshot);
        setPagination((prev) => ({ ...prev, total: (prev.total || 0) + 1 }));
        if (onNotify) onNotify(getErrorMessage(err, 'Could not delete post.'), 'error');
      }
    },
    [posts, loadStats, onNotify]
  );

  /**
   * Optimistically toggles a like immediately in UI, then reconciles with the server response.
   */
  const toggleLike = useCallback(
    async (postId) => {
      if (!user) return;
      if (likeInFlightRef.current.has(postId)) return;

      const previousPost = postsRef.current.find((post) => post.id === postId) || null;
      if (!previousPost) return;

      setPosts((prev) =>
        prev.map((post) => {
          if (post.id !== postId) return post;
          const nextLiked = !post.isLiked;
          const nextLikes = nextLiked
            ? [...post.likes, { userId: user.id, username: user.username, createdAt: new Date().toISOString() }]
            : post.likes.filter((like) => like.userId !== user.id);

          return {
            ...post,
            isLiked: nextLiked,
            likes: nextLikes,
            likedBy: nextLikes.map((like) => like.username),
            likesCount: nextLikes.length,
          };
        })
      );

      // Keep sidebar stats crisp and instant too
      const delta = previousPost.isLiked ? -1 : 1;
      setStats((prev) => ({
        ...prev,
        totalLikes: Math.max((prev.totalLikes || 0) + delta, 0),
      }));

      likeInFlightRef.current.add(postId);
      try {
        const data = await toggleLikeRequest(postId);
        if (data?.post) {
          setPosts((prev) => prev.map((post) => (post.id === postId ? data.post : post)));
          // Remove from "Liked" filter only after the server confirms unlike
          if (filter === 'liked' && !data.liked) {
            setPosts((prev) => prev.filter((post) => post.id !== postId));
            setPagination((prev) => ({ ...prev, total: Math.max((prev.total || 1) - 1, 0) }));
          }
        }
        loadStats();
      } catch (err) {
        // Roll back optimistic state on error
        if (previousPost) {
          setPosts((prev) => prev.map((post) => (post.id === postId ? previousPost : post)));
        }
        loadStats();
        if (onNotify) onNotify(getErrorMessage(err, 'Could not update like.'), 'error');
      } finally {
        likeInFlightRef.current.delete(postId);
      }
    },
    [user, filter, loadStats, onNotify]
  );

  /**
   * Optimistically appends a comment immediately in UI, then replaces it with the saved record.
   */
  const addComment = useCallback(
    async (postId, text) => {
      if (!user) return false;
      const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const optimisticComment = {
        id: tempId,
        userId: user.id,
        username: user.username,
        text: text.trim(),
        createdAt: new Date().toISOString(),
        pending: true,
      };

      setPosts((prev) =>
        prev.map((post) => {
          if (post.id !== postId) return post;
          const nextComments = [...post.comments, optimisticComment];
          return {
            ...post,
            comments: nextComments,
            commentsCount: nextComments.length,
          };
        })
      );
      setStats((prev) => ({ ...prev, totalComments: (prev.totalComments || 0) + 1 }));

      try {
        const data = await addCommentRequest(postId, text.trim());
        if (data?.post) {
          setPosts((prev) => prev.map((post) => (post.id === postId ? data.post : post)));
        }
        loadStats();
        return true;
      } catch (err) {
        // Roll back optimistic comment on error
        setPosts((prev) =>
          prev.map((post) => {
            if (post.id !== postId) return post;
            const nextComments = post.comments.filter((c) => c.id !== tempId);
            return {
              ...post,
              comments: nextComments,
              commentsCount: nextComments.length,
            };
          })
        );
        loadStats();
        if (onNotify) onNotify(getErrorMessage(err, 'Could not post comment.'), 'error');
        return false;
      }
    },
    [user, loadStats, onNotify]
  );

  const deleteComment = useCallback(
    async (postId, commentId) => {
      const previousPost = postsRef.current.find((post) => post.id === postId) || null;
      setPosts((prev) =>
        prev.map((post) => {
          if (post.id !== postId) return post;
          const nextComments = post.comments.filter((c) => c.id !== commentId);
          return {
            ...post,
            comments: nextComments,
            commentsCount: nextComments.length,
          };
        })
      );

      try {
        const data = await deleteCommentRequest(postId, commentId);
        if (data?.post) {
          setPosts((prev) => prev.map((post) => (post.id === postId ? data.post : post)));
        }
        loadStats();
        if (onNotify) onNotify('Comment deleted.', 'success');
      } catch (err) {
        if (previousPost) {
          setPosts((prev) => prev.map((post) => (post.id === postId ? previousPost : post)));
        }
        if (onNotify) onNotify(getErrorMessage(err, 'Could not delete comment.'), 'error');
      }
    },
    [loadStats, onNotify]
  );

  return {
    posts,
    loading,
    loadingMore,
    error,
    pagination,
    stats,
    statsLoading,
    refresh: loadInitial,
    refreshStats: loadStats,
    loadMore,
    createPost,
    deletePost,
    toggleLike,
    addComment,
    deleteComment,
  };
}
