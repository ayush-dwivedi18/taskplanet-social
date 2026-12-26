import apiClient from './client';

export async function fetchPostsRequest({
  filter = 'all',
  search = '',
  author = '',
  cursor = null,
  page = 1,
  limit = 8,
} = {}) {
  const params = { filter, limit };
  if (search) params.search = search;
  if (author) params.author = author;
  if (filter === 'popular') {
    params.page = page;
  } else if (cursor) {
    params.cursor = cursor;
  }

  const { data } = await apiClient.get('/posts', { params });
  return data;
}

export async function fetchStatsRequest() {
  const { data } = await apiClient.get('/posts/stats');
  return data;
}

export async function createPostRequest({ text = '', image = '' }) {
  const { data } = await apiClient.post('/posts', { text, image });
  return data;
}

export async function deletePostRequest(postId) {
  const { data } = await apiClient.delete(`/posts/${postId}`);
  return data;
}

export async function toggleLikeRequest(postId) {
  const { data } = await apiClient.post(`/posts/${postId}/like`);
  return data;
}

export async function addCommentRequest(postId, text) {
  const { data } = await apiClient.post(`/posts/${postId}/comments`, { text });
  return data;
}

export async function deleteCommentRequest(postId, commentId) {
  const { data } = await apiClient.delete(`/posts/${postId}/comments/${commentId}`);
  return data;
}
