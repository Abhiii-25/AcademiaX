import { STORAGE_KEYS } from './constants';

/**
 * Thin wrapper around localStorage for persisting the JWT and the
 * logged-in user's basic profile, so login survives a page refresh.
 */
export const tokenStorage = {
  getToken() {
    return localStorage.getItem(STORAGE_KEYS.TOKEN);
  },
  setToken(token) {
    localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  },
  clearToken() {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  },
  getUser() {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setUser(user) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },
  clearUser() {
    localStorage.removeItem(STORAGE_KEYS.USER);
  },
  clearAll() {
    this.clearToken();
    this.clearUser();
  },
};
