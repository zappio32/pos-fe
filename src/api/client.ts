import axios from 'axios'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000',
  timeout: 5_000,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'pos_csrf',
  xsrfHeaderName: 'X-CSRF-Token',
  headers: {
    Accept: 'application/json',
  },
})
