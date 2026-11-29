import axios from 'axios';

export function getErrorMessage(err: unknown, fallback = 'Something went wrong. Try again.') {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    return data?.errors?.[0]?.message ?? data?.message ?? fallback;
  }
  return fallback;
}
