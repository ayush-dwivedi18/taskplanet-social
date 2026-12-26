import apiClient from './client';

export async function signupRequest({ username, email, password }) {
  const { data } = await apiClient.post('/auth/signup', { username, email, password });
  return data;
}

export async function loginRequest({ email, password }) {
  const { data } = await apiClient.post('/auth/login', { email, password });
  return data;
}

export async function fetchMeRequest() {
  const { data } = await apiClient.get('/auth/me');
  return data;
}

export async function updateBioRequest(bio) {
  const { data } = await apiClient.patch('/auth/me', { bio });
  return data;
}
