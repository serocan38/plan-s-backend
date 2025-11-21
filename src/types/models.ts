export interface User {
  id: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
  createdAt: string;
  updatedAt: string;
}

export interface UserResponse {
  id: string;
  email: string;
  role: 'admin' | 'user';
  createdAt: string;
  updatedAt: string;
}

export interface Satellite {
  id: string;
  noradId: string;
  name: string;
  tle: {
    line1: string;
    line2: string;
    epoch: string;
  };
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  role?: 'admin' | 'user';
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: 'admin' | 'user';
}
