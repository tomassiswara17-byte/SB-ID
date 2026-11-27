import crypto from 'node:crypto';
import type { User } from '@supabase/supabase-js';
import { NextFunction, Request, Response } from 'express';
import { getSupabaseAdmin, isSupabaseAdminConfigured } from '../lib/supabaseAdmin.ts';

export interface AdminRequest extends Request {
  adminActor?: string;
}

export interface AuthenticatedUserRequest extends Request {
  authUser?: User;
  accessToken?: string;
}

function timingSafeMatch(candidate: string, expected: string): boolean {
  const a = Buffer.from(candidate, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || a.length === 0) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

function getAllowedAdminEmails(): Set<string> {
  const raw = process.env.SB_ADMIN_EMAILS || process.env.SB_ID_ADMIN_EMAILS || '';
  return new Set(
    raw
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean)
  );
}

function getConfiguredAdminSecret(): string {
  return (process.env.SB_ADMIN_SECRET || process.env.SB_ID_ADMIN_SECRET || '').trim();
}

export function isAuthorizedAdminEmail(user: User): boolean {
  const userEmail = (user.email || '').trim().toLowerCase();
  if (!userEmail) {
    return false;
  }
  const isEmailVerified = Boolean(
    user.email_confirmed_at ||
      (user as { confirmed_at?: string | null }).confirmed_at
  );
  if (!isEmailVerified) {
    return false;
  }
  const allowedEmails = getAllowedAdminEmails();
  return allowedEmails.has(userEmail);
}

export const requireAuthenticatedUser = async (
  req: AuthenticatedUserRequest,
  res: Response,
  next: NextFunction
) => {
  res.setHeader('Cache-Control', 'no-store');

  if (!isSupabaseAdminConfigured()) {
    return res.status(503).json({
      error:
        'Server-side Supabase authentication is not configured. Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.',
    });
  }

  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.slice('Bearer '.length).trim()
      : '';

  if (!bearerToken) {
    return res.status(401).json({ error: 'Unauthorized: Missing Supabase session token.' });
  }

  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.auth.getUser(bearerToken);
    if (error || !data.user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid or expired Supabase session.' });
    }
    req.authUser = data.user;
    req.accessToken = bearerToken;
    return next();
  } catch (err) {
    console.error('User session verification error:', err);
    return res.status(500).json({ error: 'Unable to verify user session.' });
  }
};

export const requireAdminAuth = async (
  req: AdminRequest,
  res: Response,
  next: NextFunction
) => {
  res.setHeader('Cache-Control', 'no-store');

  if (!isSupabaseAdminConfigured()) {
    return res.status(503).json({
      error:
        'Server-side Supabase Admin is not configured. Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.',
    });
  }

  // 1. Server-to-server admin secret (SB_ADMIN_SECRET)
  const configuredAdminSecret = getConfiguredAdminSecret();
  const headerSecret = req.headers['x-admin-secret'];
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.slice('Bearer '.length).trim()
      : '';

  if (headerSecret !== undefined) {
    if (
      typeof headerSecret !== 'string' ||
      !configuredAdminSecret ||
      !timingSafeMatch(headerSecret.trim(), configuredAdminSecret)
    ) {
      return res.status(401).json({ error: 'Unauthorized: Invalid admin secret.' });
    }
    req.adminActor = 'server-admin-secret';
    return next();
  }

  if (configuredAdminSecret && bearerToken && timingSafeMatch(bearerToken, configuredAdminSecret)) {
    req.adminActor = 'server-admin-secret';
    return next();
  }

  // 2. Authenticated Supabase user verified server-side against SB_ADMIN_EMAILS (or explicit admin role)
  if (!bearerToken) {
    return res.status(401).json({ error: 'Unauthorized: Missing admin credentials.' });
  }

  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.auth.getUser(bearerToken);
    if (error || !data.user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid Supabase access token.' });
    }

    const appRole = String(data.user.app_metadata?.role || '').toLowerCase();
    const isAppMetadataAdmin = appRole === 'admin' || appRole === 'super_admin';
    const isEmailAllowlisted = isAuthorizedAdminEmail(data.user);

    if (!isAppMetadataAdmin && !isEmailAllowlisted) {
      return res.status(403).json({
        error: 'Forbidden: Caller does not have administrative privileges.',
      });
    }

    req.adminActor = data.user.email || data.user.id;
    return next();
  } catch (err) {
    console.error('Admin verification error:', err);
    return res.status(500).json({ error: 'Unable to verify admin authorization.' });
  }
};
