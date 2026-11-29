import type { Request, Response, NextFunction } from 'express';
import { db } from './db.ts';
import { hashToken } from './security.ts';

export type UserRole = 'super_admin' | 'admin' | 'regional_manager' | 'distributor' | 'customer';

export interface AuthUser {
  id: number;
  email: string;
  mobile: string;
  role: UserRole;
  full_name: string;
  status: string;
  memberId: number | null;
  memberCode: string | null;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
      sessionTokenHash?: string;
    }
  }
}

function loadSessionUser(req: Request): { user: AuthUser; tokenHash: string } | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const rawToken = authHeader.slice(7).trim();
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.mobile, u.role, u.full_name, u.status,
              m.id as member_id, m.member_code
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN members m ON m.user_id = u.id
       WHERE s.token_hash = ? AND s.expires_at > datetime('now')`
    )
    .get(tokenHash) as
    | {
        id: number;
        email: string;
        mobile: string;
        role: UserRole;
        full_name: string;
        status: string;
        member_id: number | null;
        member_code: string | null;
      }
    | undefined;

  if (!row || row.status !== 'active') return null;

  return {
    tokenHash,
    user: {
      id: row.id,
      email: row.email,
      mobile: row.mobile,
      role: row.role,
      full_name: row.full_name,
      status: row.status,
      memberId: row.member_id,
      memberCode: row.member_code,
    },
  };
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const resolved = loadSessionUser(req);
  if (resolved) {
    req.authUser = resolved.user;
    req.sessionTokenHash = resolved.tokenHash;
  }
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const resolved = loadSessionUser(req);
  if (!resolved) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  req.authUser = resolved.user;
  req.sessionTokenHash = resolved.tokenHash;
  next();
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(req.authUser.role)) {
      res.status(403).json({ error: 'Access denied for your account role.' });
      return;
    }
    next();
  };
}
