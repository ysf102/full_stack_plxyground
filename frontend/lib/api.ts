import axios from 'axios';

const configured = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/+$/, '');
const inferredWebBase =
  typeof window !== 'undefined' && window.location?.hostname
    ? `${window.location.protocol}//${window.location.hostname}:3011`
    : null;
const baseURL = configured || inferredWebBase || 'http://localhost:3011';

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

