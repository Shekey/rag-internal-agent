export interface SessionAPI {
  jti: string;
  family: string;   // shared across every token in one rotation chain
  userId: string;
  email: string;
  hasMembership: boolean;
  expiresAt: Date;
  consumed: boolean; // true after the token has been rotated out
}

// NOTE: In-memory store. Works in single-process deployments (next dev, next start).
// For serverless / edge deployments (e.g. Vercel) replace with Redis or Postgres.
const sessions = new Map<string, SessionAPI>();

export const sessionClient = {
  // family omitted → new chain (login / register).
  // family provided → continuation of an existing chain (rotation).
  create({ userId, email, hasMembership, expiresInSeconds, family }: {
    userId: string;
    email: string;
    hasMembership: boolean;
    expiresInSeconds: number;
    family?: string;
  }): SessionAPI {
    const session: SessionAPI = {
      jti: crypto.randomUUID(),
      family: family ?? crypto.randomUUID(),
      userId,
      email,
      hasMembership,
      expiresAt: new Date(Date.now() + expiresInSeconds * 1000),
      consumed: false,
    };
    sessions.set(session.jti, session);
    return session;
  },

  // Returns the session even if consumed — caller needs that to detect reuse.
  // Only evicts on expiry (at that point the JWT itself is also expired, so
  // jwtVerify would have already rejected it before we get here).
  findByJti(jti: string): SessionAPI | null {
    const session = sessions.get(jti);
    if (!session) return null;
    if (session.expiresAt < new Date()) {
      sessions.delete(jti);
      return null;
    }
    return session;
  },

  // Mark a token as used. The record stays so reuse can be detected later.
  consume(jti: string): void {
    const session = sessions.get(jti);
    if (session) {
      session.consumed = true;
    }
  },

  // Nuke every token in a rotation chain. Called on reuse detection or logout.
  deleteFamily(family: string): void {
    for (const [jti, session] of sessions) {
      if (session.family === family) {
        sessions.delete(jti);
      }
    }
  },
};
