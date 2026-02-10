/**
 * Base URL của backend API (email, WhatsApp, push admin).
 * Set EXPO_PUBLIC_API_URL khi build (e.g. https://your-api.vercel.app)
 */
export const API_BASE_URL =
  typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL
    ? process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '')
    : '';
