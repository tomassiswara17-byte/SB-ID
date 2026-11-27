import { NextFunction, Request, Response } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { verifySessionToken } from '../lib/security.ts';
import {
  findUserById,
  findUserByUid,
  upsertGoogleUser,
  verifyAndTouchSession,
} from '../db/repository.ts';

export interface DbUserSummary {
  id: number;
  uid: string;
  email: string;
  authProvider: string;
  fullName: string;
  preferredLanguage: string;
}

export interface AuthRequest extends Request {
  dbUser?: DbUserSummary;
  sessionTokenId?: string | null;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing bearer token' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Empty token' });
  }

  // 1. Check SB ID signed session token (Email & Password auth)
  if (token.startsWith('sb1.')) {
    const payload = verifySessionToken(token);
    if (!payload) {
      return res.status(401).json({ error: 'Unauthorized: Invalid or expired session token' });
    }
    try {
      const activeSession = await verifyAndTouchSession(payload.sid, payload.userId);
      if (!activeSession) {
        return res.status(401).json({ error: 'Unauthorized: Session has been revoked' });
      }
      const user = await findUserById(payload.userId);
      if (!user) {
        return res.status(401).json({ error: 'Unauthorized: Account not found' });
      }
      req.dbUser = {
        id: user.id,
        uid: user.uid,
        email: user.email,
        authProvider: user.authProvider,
        fullName: user.fullName,
        preferredLanguage: user.preferredLanguage,
      };
      req.sessionTokenId = payload.sid;
      return next();
    } catch (error) {
      console.error('Session verification error:', error);
      return res.status(500).json({ error: 'Authentication verification failed' });
    }
  }

  // 2. Verify Firebase ID Token (Google OAuth Sign-In)
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    let user = await findUserByUid(decoded.uid);
    if (!user) {
      user = await upsertGoogleUser({
        uid: decoded.uid,
        email: decoded.email || `${decoded.uid}@users.satriabusiness.co`,
        fullName: decoded.name || decoded.email?.split('@')[0] || 'Satria Member',
        avatarUrl: decoded.picture || null,
      });
    }
    req.dbUser = {
      id: user.id,
      uid: user.uid,
      email: user.email,
      authProvider: user.authProvider,
      fullName: user.fullName,
      preferredLanguage: user.preferredLanguage,
    };
    req.sessionTokenId = null;
    return next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid identity token' });
  }
};
