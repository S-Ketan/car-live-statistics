const API_URL = import.meta.env.VITE_API_URL;

export const apiCall = async (
  endpoint: string,
  options: RequestInit = {},
  token?: string | null
) => {
  const headers = {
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
