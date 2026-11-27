import { and, desc, eq } from 'drizzle-orm';
import crypto from 'node:crypto';
import { db } from '../db/index.ts';
import {
  ecosystemApps,
  securityAuditEvents,
  subscriptions,
  userProductAccess,
  userSessions,
  users,
} from '../db/schema.ts';
import { sanitizeUser } from '../lib/security.ts';

export const SUPPORTED_LANGUAGES = ['en', 'id', 'es', 'fr', 'de', 'zh', 'ar'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

const DEFAULT_ECOSYSTEM_APPS = [
  {
    slug: 'sb-business-hub',
    name: 'SB Business Hub',
    category: 'Operations Suite',
    description:
      'Central workspace for Satria Business Co. client operations, SOPs, and executive workflows. Linked via SB ID Single Sign-On.',
    launchUrl: 'https://hub.satriabusiness.co',
    oauthClientSlug: 'sb-client-hub-core',
    isCore: true,
  },
  {
    slug: 'sb-ledger-pro',
    name: 'SB Ledger',
    category: 'Financial Governance',
    description:
      'Automated bookkeeping, multi-currency invoicing, and compliance ledgers integrated with your SB ID organization profile.',
    launchUrl: 'https://ledger.satriabusiness.co',
    oauthClientSlug: 'sb-client-ledger',
    isCore: false,
  },
  {
    slug: 'sb-analytics-cloud',
    name: 'SB Analytics',
    category: 'Executive Intelligence',
    description:
      'Cross-product KPI telemetry, cohort retention models, and quarterly performance exports for leadership teams.',
    launchUrl: 'https://analytics.satriabusiness.co',
    oauthClientSlug: 'sb-client-analytics',
    isCore: false,
  },
  {
    slug: 'sb-vault-docs',
    name: 'SB Vault',
    category: 'Document Custody',
    description:
      'Encrypted contract repository, corporate bylaws archive, and role-based document sharing across subsidiaries.',
    launchUrl: 'https://vault.satriabusiness.co',
    oauthClientSlug: 'sb-client-vault',
    isCore: false,
  },
];

export async function ensureEcosystemSeeded() {
  try {
    for (const app of DEFAULT_ECOSYSTEM_APPS) {
      await db
        .insert(ecosystemApps)
        .values(app)
        .onConflictDoUpdate({
          target: ecosystemApps.slug,
          set: {
            name: app.name,
            category: app.category,
            description: app.description,
            launchUrl: app.launchUrl,
            oauthClientSlug: app.oauthClientSlug,
            isCore: app.isCore,
          },
        });
    }
    return await db.select().from(ecosystemApps).orderBy(ecosystemApps.id);
  } catch (error) {
    console.error('Failed to seed ecosystem apps:', error);
    throw new Error('Unable to load ecosystem application registry.', { cause: error });
  }
}

export async function provisionUserWorkspace(userId: number) {
  try {
    const apps = await ensureEcosystemSeeded();
    for (const app of apps) {
      const isCoreHub = app.slug === 'sb-business-hub';
      const isVault = app.slug === 'sb-vault-docs';

      await db
        .insert(userProductAccess)
        .values({
          userId,
          appId: app.id,
          accessStatus: isCoreHub || isVault ? 'active' : 'pending',
          role: isCoreHub ? 'admin' : 'member',
          ssoEnabled: isCoreHub || isVault,
        })
        .onConflictDoNothing();

      await db
        .insert(subscriptions)
        .values({
          userId,
          appId: app.id,
          planName: isCoreHub ? 'SB Core Identity Seat' : isVault ? 'Starter Custody Tier' : 'Unassigned License',
          licenseTier: isCoreHub || isVault ? 'free' : 'evaluation',
          status: isCoreHub || isVault ? 'active' : 'not_linked',
          licenseReference: isCoreHub
            ? `SBID-HUB-${String(userId).padStart(4, '0')}`
            : isVault
              ? `SBID-VLT-${String(userId).padStart(4, '0')}`
              : null,
          billingProvider: isCoreHub || isVault ? 'internal_grant' : 'not_configured',
          seatsAllocated: 1,
        })
        .onConflictDoNothing();
    }
  } catch (error) {
    console.error('Failed to provision user workspace:', error);
    throw new Error('Unable to provision initial ecosystem access.', { cause: error });
  }
}

export async function findUserById(userId: number) {
  try {
    const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database error finding user by id:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function findUserByUid(uid: string) {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database error finding user by uid:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function findUserByEmail(email: string) {
  try {
    const normalized = email.trim().toLowerCase();
    const rows = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database error finding user by email:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createEmailUser(params: {
  email: string;
  passwordHash: string;
  fullName: string;
  organization?: string;
  preferredLanguage?: SupportedLanguage;
}) {
  try {
    const uid = `sb_usr_${crypto.randomUUID()}`;
    const normalizedEmail = params.email.trim().toLowerCase();
    const inserted = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        passwordHash: params.passwordHash,
        authProvider: 'email',
        fullName: params.fullName.trim(),
        displayName: params.fullName.trim().split(' ')[0] || params.fullName.trim(),
        organization: params.organization?.trim() || 'Satria Business Co.',
        preferredLanguage: params.preferredLanguage ?? 'en',
        recoveryEmail: normalizedEmail,
        lastSignInAt: new Date(),
      })
      .returning();

    const created = inserted[0];
    await provisionUserWorkspace(created.id);
    await recordSecurityEvent(created.id, 'account_registered', 'Created SB ID account via Email & Password');
    return created;
  } catch (error) {
    console.error('Database error creating user:', error);
    throw new Error('Unable to register account. Please verify your details.', { cause: error });
  }
}

export async function upsertGoogleUser(params: {
  uid: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
}) {
  try {
    const normalizedEmail = params.email.trim().toLowerCase();
    const existingByEmail = await findUserByEmail(normalizedEmail);

    let userRecord;
    if (existingByEmail && existingByEmail.uid !== params.uid) {
      const updated = await db
        .update(users)
        .set({
          uid: params.uid,
          authProvider: 'google',
          avatarUrl: params.avatarUrl || existingByEmail.avatarUrl,
          lastSignInAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(users.id, existingByEmail.id))
        .returning();
      userRecord = updated[0];
    } else {
      const result = await db
        .insert(users)
        .values({
          uid: params.uid,
          email: normalizedEmail,
          authProvider: 'google',
          fullName: params.fullName.trim() || normalizedEmail.split('@')[0],
          displayName: params.fullName.trim().split(' ')[0] || 'Member',
          avatarUrl: params.avatarUrl || null,
          recoveryEmail: normalizedEmail,
          lastSignInAt: new Date(),
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: {
            email: normalizedEmail,
            avatarUrl: params.avatarUrl || undefined,
            lastSignInAt: new Date(),
            updatedAt: new Date(),
          },
        })
        .returning();
      userRecord = result[0];
    }

    await provisionUserWorkspace(userRecord.id);
    await recordSecurityEvent(userRecord.id, 'sign_in_google', 'Authenticated session via Google OAuth');
    return userRecord;
  } catch (error) {
    console.error('Database error upserting Google user:', error);
    throw new Error('Unable to synchronize Google identity profile.', { cause: error });
  }
}

export async function createSessionRecord(params: {
  userId: number;
  deviceLabel: string;
  ipHint: string;
  authMethod: 'email' | 'google';
}) {
  try {
    const sessionTokenId = crypto.randomUUID();
    const rows = await db
      .insert(userSessions)
      .values({
        userId: params.userId,
        sessionTokenId,
        deviceLabel: params.deviceLabel,
        ipHint: params.ipHint,
        authMethod: params.authMethod,
      })
      .returning();
    return rows[0];
  } catch (error) {
    console.error('Database error creating session:', error);
    throw new Error('Unable to initialize authenticated session.', { cause: error });
  }
}

export async function verifyAndTouchSession(sessionTokenId: string, userId: number) {
  try {
    const rows = await db
      .select()
      .from(userSessions)
      .where(
        and(
          eq(userSessions.sessionTokenId, sessionTokenId),
          eq(userSessions.userId, userId),
          eq(userSessions.revoked, false)
        )
      )
      .limit(1);

    if (!rows[0]) {
      return null;
    }

    await db
      .update(userSessions)
      .set({ lastActiveAt: new Date() })
      .where(eq(userSessions.id, rows[0].id));

    return rows[0];
  } catch (error) {
    console.error('Database error verifying session:', error);
    throw new Error('Session verification failed.', { cause: error });
  }
}

export async function revokeSessionRecord(sessionId: number, userId: number) {
  try {
    const updated = await db
      .update(userSessions)
      .set({ revoked: true })
      .where(and(eq(userSessions.id, sessionId), eq(userSessions.userId, userId)))
      .returning();
    if (updated[0]) {
      await recordSecurityEvent(
        userId,
        'session_revoked',
        `Revoked session on ${updated[0].deviceLabel}`
      );
    }
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database error revoking session:', error);
    throw new Error('Unable to revoke selected session.', { cause: error });
  }
}

export async function revokeSessionByTokenId(sessionTokenId: string, userId: number) {
  try {
    await db
      .update(userSessions)
      .set({ revoked: true })
      .where(
        and(eq(userSessions.sessionTokenId, sessionTokenId), eq(userSessions.userId, userId))
      );
  } catch (error) {
    console.error('Database error revoking session token:', error);
  }
}

export async function recordSecurityEvent(userId: number, eventType: string, summary: string) {
  try {
    await db.insert(securityAuditEvents).values({
      userId,
      eventType,
      summary,
    });
  } catch (error) {
    console.error('Database error recording security event:', error);
  }
}

export async function updateUserProfile(
  userId: number,
  updates: {
    fullName?: string;
    displayName?: string;
    jobTitle?: string;
    organization?: string;
    phone?: string;
    country?: string;
    timezone?: string;
    recoveryEmail?: string;
  }
) {
  try {
    const updated = await db
      .update(users)
      .set({
        ...(updates.fullName !== undefined ? { fullName: updates.fullName.trim() } : {}),
        ...(updates.displayName !== undefined ? { displayName: updates.displayName.trim() } : {}),
        ...(updates.jobTitle !== undefined ? { jobTitle: updates.jobTitle.trim() } : {}),
        ...(updates.organization !== undefined ? { organization: updates.organization.trim() } : {}),
        ...(updates.phone !== undefined ? { phone: updates.phone.trim() } : {}),
        ...(updates.country !== undefined ? { country: updates.country.trim() } : {}),
        ...(updates.timezone !== undefined ? { timezone: updates.timezone.trim() } : {}),
        ...(updates.recoveryEmail !== undefined ? { recoveryEmail: updates.recoveryEmail.trim().toLowerCase() } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    await recordSecurityEvent(userId, 'profile_updated', 'Updated SB ID profile details');
    return updated[0];
  } catch (error) {
    console.error('Database error updating user profile:', error);
    throw new Error('Unable to save profile changes.', { cause: error });
  }
}

export async function updateUserLanguage(userId: number, language: SupportedLanguage) {
  try {
    const updated = await db
      .update(users)
      .set({
        preferredLanguage: language,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    await recordSecurityEvent(
      userId,
      'language_changed',
      `Updated interface language preference to ${language.toUpperCase()}`
    );
    return updated[0];
  } catch (error) {
    console.error('Database error updating language:', error);
    throw new Error('Unable to save language preference.', { cause: error });
  }
}

export async function updateUserMfa(userId: number, mfaEnabled: boolean) {
  try {
    const updated = await db
      .update(users)
      .set({
        mfaEnabled,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    await recordSecurityEvent(
      userId,
      mfaEnabled ? 'mfa_enabled' : 'mfa_disabled',
      mfaEnabled
        ? 'Enabled Multi-Factor Authentication enforcement'
        : 'Disabled Multi-Factor Authentication enforcement'
    );
    return updated[0];
  } catch (error) {
    console.error('Database error updating MFA setting:', error);
    throw new Error('Unable to update MFA setting.', { cause: error });
  }
}

export async function updateUserPasswordHash(userId: number, newPasswordHash: string) {
  try {
    const updated = await db
      .update(users)
      .set({
        passwordHash: newPasswordHash,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    await recordSecurityEvent(userId, 'password_changed', 'Updated SB ID account password');
    return updated[0];
  } catch (error) {
    console.error('Database error updating password:', error);
    throw new Error('Unable to update account password.', { cause: error });
  }
}

export async function updateProductAccess(
  userId: number,
  appId: number,
  updates: { ssoEnabled?: boolean; accessStatus?: 'active' | 'restricted' | 'pending' }
) {
  try {
    const updated = await db
      .update(userProductAccess)
      .set({
        ...(updates.ssoEnabled !== undefined ? { ssoEnabled: updates.ssoEnabled } : {}),
        ...(updates.accessStatus !== undefined ? { accessStatus: updates.accessStatus } : {}),
      })
      .where(and(eq(userProductAccess.userId, userId), eq(userProductAccess.appId, appId)))
      .returning();

    if (updated[0]) {
      await recordSecurityEvent(
        userId,
        'product_access_modified',
        `Updated SSO/access configuration for product #${appId}`
      );
    }
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database error updating product access:', error);
    throw new Error('Unable to update product access settings.', { cause: error });
  }
}

export async function touchProductLaunch(userId: number, appId: number) {
  try {
    const updated = await db
      .update(userProductAccess)
      .set({ lastAccessedAt: new Date() })
      .where(and(eq(userProductAccess.userId, userId), eq(userProductAccess.appId, appId)))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database error recording product launch:', error);
    throw new Error('Unable to record application launch.', { cause: error });
  }
}

export async function registerEcosystemAppForUser(
  userId: number,
  params: {
    slug: string;
    name: string;
    category: string;
    description: string;
    launchUrl: string;
  }
) {
  try {
    const oauthClientSlug = `sb-client-${params.slug}`;
    const inserted = await db
      .insert(ecosystemApps)
      .values({
        slug: params.slug,
        name: params.name,
        category: params.category,
        description: params.description,
        launchUrl: params.launchUrl,
        oauthClientSlug,
        isCore: false,
      })
      .returning();

    const app = inserted[0];

    await db.insert(userProductAccess).values({
      userId,
      appId: app.id,
      accessStatus: 'active',
      role: 'owner',
      ssoEnabled: true,
    });

    await db.insert(subscriptions).values({
      userId,
      appId: app.id,
      planName: 'Connected OIDC App',
      licenseTier: 'free',
      status: 'not_linked',
      billingProvider: 'not_configured',
      seatsAllocated: 1,
    });

    await recordSecurityEvent(
      userId,
      'ecosystem_app_registered',
      `Registered future ecosystem client "${app.name}" (${oauthClientSlug})`
    );
    return app;
  } catch (error) {
    console.error('Database error registering ecosystem app:', error);
    throw new Error('Unable to register application. Verify the slug is unique.', { cause: error });
  }
}

export async function getAccountSnapshot(userId: number, currentSessionTokenId?: string | null) {
  try {
    const user = await findUserById(userId);
    if (!user) {
      return null;
    }

    const accessRows = await db
      .select({
        accessId: userProductAccess.id,
        accessStatus: userProductAccess.accessStatus,
        role: userProductAccess.role,
        ssoEnabled: userProductAccess.ssoEnabled,
        lastAccessedAt: userProductAccess.lastAccessedAt,
        grantedAt: userProductAccess.grantedAt,
        appId: ecosystemApps.id,
        slug: ecosystemApps.slug,
        name: ecosystemApps.name,
        category: ecosystemApps.category,
        description: ecosystemApps.description,
        launchUrl: ecosystemApps.launchUrl,
        oauthClientSlug: ecosystemApps.oauthClientSlug,
        isCore: ecosystemApps.isCore,
      })
      .from(userProductAccess)
      .innerJoin(ecosystemApps, eq(userProductAccess.appId, ecosystemApps.id))
      .where(eq(userProductAccess.userId, userId))
      .orderBy(ecosystemApps.id);

    const subscriptionRows = await db
      .select({
        id: subscriptions.id,
        appId: subscriptions.appId,
        appName: ecosystemApps.name,
        appSlug: ecosystemApps.slug,
        planName: subscriptions.planName,
        licenseTier: subscriptions.licenseTier,
        status: subscriptions.status,
        licenseReference: subscriptions.licenseReference,
        billingProvider: subscriptions.billingProvider,
        seatsAllocated: subscriptions.seatsAllocated,
        renewsAt: subscriptions.renewsAt,
        createdAt: subscriptions.createdAt,
      })
      .from(subscriptions)
      .innerJoin(ecosystemApps, eq(subscriptions.appId, ecosystemApps.id))
      .where(eq(subscriptions.userId, userId))
      .orderBy(ecosystemApps.id);

    const sessionRows = await db
      .select()
      .from(userSessions)
      .where(eq(userSessions.userId, userId))
      .orderBy(desc(userSessions.lastActiveAt))
      .limit(12);

    const auditRows = await db
      .select()
      .from(securityAuditEvents)
      .where(eq(securityAuditEvents.userId, userId))
      .orderBy(desc(securityAuditEvents.createdAt))
      .limit(15);

    return {
      user: sanitizeUser(user),
      products: accessRows,
      subscriptions: subscriptionRows,
      sessions: sessionRows.map((s) => ({
        ...s,
        isCurrent: Boolean(currentSessionTokenId && s.sessionTokenId === currentSessionTokenId),
      })),
      securityEvents: auditRows,
    };
  } catch (error) {
    console.error('Database error building account snapshot:', error);
    throw new Error('Unable to load SB ID account workspace.', { cause: error });
  }
}
