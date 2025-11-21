export interface IAuthSessionData {
  userId: string;
  email: string;
  role: string;
  createdAt: number;
}

export interface ISessionService {
  createAuthSession(sessionData: IAuthSessionData): Promise<string>;
  getAuthSession(sessionId: string): Promise<IAuthSessionData | null>;
  deleteAuthSession(sessionId: string): Promise<void>;
  extendAuthSession(sessionId: string): Promise<void>;

  getAllAuthSessions(): Promise<string[]>;
  deleteAllUserSessions(userId: string): Promise<void>;
  clearAllSessions(): Promise<void>;
  getSessionStats(): Promise<{ totalAuthSessions: number }>;
}
