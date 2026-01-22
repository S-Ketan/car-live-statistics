import { API_URL } from "../features/utils";

export const apiCall = async (
  endpoint: string,
  options: RequestInit = {},
  token?: string | null
) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return response;
};
