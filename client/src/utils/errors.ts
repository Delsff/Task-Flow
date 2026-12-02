import axios from 'axios';

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (data?.errors?.length) {
      return data.errors[0].message;
    }
    if (data?.message) return data.message;
    if (!err.response) return 'Server is unreachable. Try again in a moment.';
  }
  return 'Something went wrong';
}
