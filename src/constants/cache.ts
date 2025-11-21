export const CACHE_KEYS = {
  USER_PREFIX: 'user:',
  EMAIL_INDEX: 'user:email:',
  AUTH_SESSION_PREFIX: 'auth_session:',
  TLE_PREFIX: 'tle:',
  SEARCH_PREFIX: 'search:',
} as const;

export const CACHE_TTL = {
  AUTH_SESSION: 7 * 24 * 60 * 60, // 7 days
  TLE: 24 * 60 * 60, // 24 hours
  SEARCH: 12 * 60 * 60, // 12 hours
} as const;

export const SECURITY = {
  BCRYPT_SALT_ROUNDS: 10,
  JWT_DEFAULT_SECRET: 'your-secret-key-change-in-production',
} as const;
