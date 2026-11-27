import express from 'express';
import {
  AdminProductRole,
  adminGrantProductAccess,
  adminListAllProductAccess,
  adminListProductAccess,
  adminRevokeProductAccess,
  checkSupabaseAdminConnection,
  isSupabaseAdminConfigured,
  isUuid,
  listUserProductAccessUnderRls,
} from '../src/lib/supabaseAdmin.ts';
import {
  AdminRequest,
  AuthenticatedUserRequest,
  isAuthorizedAdminEmail,
  requireAdminAuth,
  requireAuthenticatedUser,
} from '../src/middleware/adminAuth.ts';

const ALLOWED_ROLES: AdminProductRole[] = ['owner', 'admin', 'member', 'viewer'];
const PRODUCT_CODE_REGEX = /^[a-z0-9][a-z0-9_-]{1,63}$/i;

/**
 * Builds the SB ID API (Express app). No static files, no Vite, no listen():
 * used by both the local server (server.ts) and the Vercel function (api/index.js).
 */
export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '128kb' }));

  // Service health and live server-side readiness probe (never exposes secret values)
  app.get('/api/health', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const configured = isSupabaseAdminConfigured();
    const diagnostics = configured ? await checkSupabaseAdminConnection() : null;

    res.json({
      ok: true,
      service: 'sb-id',
      supabaseAdminConfigured: configured,
      supabaseConnected: diagnostics ? diagnostics.connected : false,
      authAdminOk: diagnostics ? diagnostics.authAdminOk : false,
      productAccessTableOk: diagnostics ? diagnostics.tables.sb_user_product_access.ok : false,
      adminSecretConfigured: Boolean(
        (process.env.SB_ADMIN_SECRET || process.env.SB_ID_ADMIN_SECRET || '').trim()
      ),
      adminEmailsConfigured: Boolean(
        (process.env.SB_ADMIN_EMAILS || process.env.SB_ID_ADMIN_EMAILS || '').trim()
      ),
    });
  });

  // Authenticated User: server-side check whether the caller's verified email is listed in SB_ADMIN_EMAILS
  app.get(
    '/api/admin/me',
    requireAuthenticatedUser,
    (req: AuthenticatedUserRequest, res) => {
      const user = req.authUser!;
      return res.json({
        isAdmin: isAuthorizedAdminEmail(user),
      });
    }
  );

  // Server-side Admin: detailed Supabase table & auth diagnostics
  app.get('/api/admin/diagnostics', requireAdminAuth, async (req: AdminRequest, res) => {
    try {
      const diagnostics = await checkSupabaseAdminConnection();
      return res.json({
        ok: diagnostics.connected,
        actor: req.adminActor,
        diagnostics,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to run Supabase admin diagnostics.';
      return res.status(500).json({ error: message });
    }
  });

  // Authenticated User: read-only retrieval of own product access rows using user's JWT under RLS
  app.get(
    '/api/product-access',
    requireAuthenticatedUser,
    async (req: AuthenticatedUserRequest, res) => {
      try {
        const verifiedUser = req.authUser!;
        const records = await listUserProductAccessUnderRls(verifiedUser.id, req.accessToken!);
        return res.json({
          userId: verifiedUser.id,
          empty: records.length === 0,
          records,
        });
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Unable to retrieve product access records.';
        const statusCode = message.includes('(42501)') ? 403 : 500;
        return res.status(statusCode).json({ error: message });
      }
    }
  );

  // Server-side Admin: list all product access records & registered SB ID users (service_role on server only)
  app.get('/api/admin/product-access', requireAdminAuth, async (req: AdminRequest, res) => {
    try {
      const { records, users } = await adminListAllProductAccess();
      return res.json({
        actor: req.adminActor,
        records,
        users,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to list product access records.';
      return res.status(500).json({ error: message });
    }
  });

  // Server-side Admin: inspect a target user's product access rows
  app.get('/api/admin/product-access/:userId', requireAdminAuth, async (req: AdminRequest, res) => {
    try {
      const targetUserId = String(req.params.userId || '').trim();
      if (!isUuid(targetUserId)) {
        return res.status(400).json({ error: 'userId must be a valid UUID.' });
      }
      const records = await adminListProductAccess(targetUserId);
      return res.json({
        userId: targetUserId,
        actor: req.adminActor,
        records,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to list product access records.';
      return res.status(500).json({ error: message });
    }
  });

  // Server-side Admin: grant product access to a user (uses service_role on server only)
  app.post('/api/admin/product-access/grant', requireAdminAuth, async (req: AdminRequest, res) => {
    try {
      const { userId, email, appId, productCode, appSlug, role, ssoEnabled } = req.body ?? {};

      if (userId !== undefined && (typeof userId !== 'string' || !isUuid(userId))) {
        return res.status(400).json({ error: 'userId must be a valid UUID.' });
      }
      if (
        email !== undefined &&
        (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      ) {
        return res.status(400).json({ error: 'email must be a valid email address.' });
      }
      if (!userId && !email) {
        return res.status(400).json({ error: 'Either userId or email is required.' });
      }
      if (appId !== undefined && (typeof appId !== 'string' || !isUuid(appId))) {
        return res.status(400).json({ error: 'appId must be a valid UUID.' });
      }
      const candidateCode = productCode ?? appSlug;
      if (
        candidateCode !== undefined &&
        (typeof candidateCode !== 'string' || !PRODUCT_CODE_REGEX.test(candidateCode.trim()))
      ) {
        return res.status(400).json({ error: 'productCode format is invalid.' });
      }
      if (!appId && !candidateCode) {
        return res.status(400).json({ error: 'Either productCode or appId is required.' });
      }
      if (role !== undefined && !ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({ error: 'role must be owner, admin, member, or viewer.' });
      }
      if (ssoEnabled !== undefined && typeof ssoEnabled !== 'boolean') {
        return res.status(400).json({ error: 'ssoEnabled must be a boolean.' });
      }

      const record = await adminGrantProductAccess({
        userId: typeof userId === 'string' ? userId : undefined,
        email: typeof email === 'string' ? email : undefined,
        appId: typeof appId === 'string' ? appId : undefined,
        productCode: typeof productCode === 'string' ? productCode : undefined,
        appSlug: typeof appSlug === 'string' ? appSlug : undefined,
        role: role as AdminProductRole | undefined,
        ssoEnabled: typeof ssoEnabled === 'boolean' ? ssoEnabled : true,
        actor: req.adminActor,
      });

      return res.status(200).json({
        ok: true,
        actor: req.adminActor,
        record,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to grant product access.';
      return res.status(400).json({ error: message });
    }
  });

  // Server-side Admin: revoke product access for a user
  app.post('/api/admin/product-access/revoke', requireAdminAuth, async (req: AdminRequest, res) => {
    try {
      const { recordId, userId, email, appId, productCode, appSlug } = req.body ?? {};

      if (recordId !== undefined) {
        if (typeof recordId !== 'string' || !isUuid(recordId)) {
          return res.status(400).json({ error: 'recordId must be a valid UUID.' });
        }
        const records = await adminRevokeProductAccess({
          recordId,
          actor: req.adminActor,
        });
        return res.status(200).json({
          ok: true,
          actor: req.adminActor,
          revokedCount: records.length,
          records,
        });
      }

      if (userId !== undefined && (typeof userId !== 'string' || !isUuid(userId))) {
        return res.status(400).json({ error: 'userId must be a valid UUID.' });
      }
      if (
        email !== undefined &&
        (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      ) {
        return res.status(400).json({ error: 'email must be a valid email address.' });
      }
      if (!userId && !email) {
        return res.status(400).json({ error: 'Either recordId, userId, or email is required.' });
      }
      if (appId !== undefined && (typeof appId !== 'string' || !isUuid(appId))) {
        return res.status(400).json({ error: 'appId must be a valid UUID.' });
      }
      const candidateCode = productCode ?? appSlug;
      if (
        candidateCode !== undefined &&
        (typeof candidateCode !== 'string' || !PRODUCT_CODE_REGEX.test(candidateCode.trim()))
      ) {
        return res.status(400).json({ error: 'productCode format is invalid.' });
      }
      if (!appId && !candidateCode) {
        return res.status(400).json({ error: 'Either recordId, productCode, or appId is required.' });
      }

      const records = await adminRevokeProductAccess({
        userId: typeof userId === 'string' ? userId : undefined,
        email: typeof email === 'string' ? email : undefined,
        appId: typeof appId === 'string' ? appId : undefined,
        productCode: typeof productCode === 'string' ? productCode : undefined,
        appSlug: typeof appSlug === 'string' ? appSlug : undefined,
        actor: req.adminActor,
      });

      return res.status(200).json({
        ok: true,
        actor: req.adminActor,
        revokedCount: records.length,
        records,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to revoke product access.';
      return res.status(400).json({ error: message });
    }
  });

  app.use('/api', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(404).json({ error: 'API endpoint not found.' });
  });

  return app;
}
