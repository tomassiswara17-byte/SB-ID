import type { Session, User } from '@supabase/supabase-js';
import type {
  AccountSnapshot,
  AdminDirectoryUser,
  AdminProductAccessRecord,
  ProductAccessItem,
  SubscriptionItem,
  SupportedLanguage,
  UserProfile,
} from '../types/sbid';
import { requireSupabase } from './supabase';

const VALID_LANGUAGES: SupportedLanguage[] = ['en', 'id', 'es', 'fr', 'de', 'zh', 'ar'];

function normalizeLanguage(value: unknown): SupportedLanguage {
  if (typeof value === 'string' && VALID_LANGUAGES.includes(value as SupportedLanguage)) {
    return value as SupportedLanguage;
  }
  return 'en';
}

function mapProfileRow(row: Record<string, unknown>, authUser: User): UserProfile {
  const email =
    (row.email as string | undefined) ||
    (row.work_email as string | undefined) ||
    authUser.email ||
    '';

  const fullName =
    (row.full_name as string | undefined) ||
    (authUser.user_metadata?.full_name as string | undefined) ||
    email.split('@')[0] ||
    'Satria Member';

  return {
    id: String(row.id || row.user_id || authUser.id),
    email,
    fullName,
    displayName: (row.display_name as string | null) ?? fullName.split(' ')[0] ?? null,
    jobTitle: (row.job_title as string | null) ?? null,
    organization:
      (row.organization as string | undefined) ||
      (authUser.user_metadata?.organization as string | undefined) ||
      'Satria Business Co.',
    phone: (row.phone as string | null) ?? null,
    country: (row.country as string | undefined) || 'Indonesia',
    timezone: (row.timezone as string | undefined) || 'Asia/Jakarta',
    avatarUrl: (row.avatar_url as string | null) ?? null,
    preferredLanguage: normalizeLanguage(
      row.preferred_language ?? authUser.user_metadata?.preferred_language
    ),
    mfaEnabled: Boolean(row.mfa_enabled),
    recoveryEmail: (row.recovery_email as string | null) ?? null,
    lastSignInAt: authUser.last_sign_in_at ?? null,
    createdAt: (row.created_at as string | null) ?? authUser.created_at ?? null,
    updatedAt: (row.updated_at as string | null) ?? null,
  };
}

async function insertOrUpsertProfile(
  authUser: User,
  details: {
    fullName: string;
    organization: string;
    workEmail: string;
    preferredLanguage: SupportedLanguage;
  }
): Promise<Record<string, unknown>> {
  const supabase = requireSupabase();
  const displayName = details.fullName.trim().split(' ')[0] || details.fullName.trim();

  // Primary schema: public.sb_profiles(id, email, full_name, display_name, organization, preferred_language)
  const primaryPayload = {
    id: authUser.id,
    email: details.workEmail.trim().toLowerCase(),
    full_name: details.fullName.trim(),
    display_name: displayName,
    organization: details.organization.trim() || 'Satria Business Co.',
    preferred_language: details.preferredLanguage,
    recovery_email: details.workEmail.trim().toLowerCase(),
  };

  const firstAttempt = await supabase
    .from('sb_profiles')
    .upsert(primaryPayload, { onConflict: 'id' })
    .select('*')
    .single();

  if (!firstAttempt.error && firstAttempt.data) {
    return firstAttempt.data as Record<string, unknown>;
  }

  // Fallback if user's existing table uses `work_email` instead of `email`
  if (firstAttempt.error && firstAttempt.error.message.toLowerCase().includes('email')) {
    const workEmailPayload = {
      id: authUser.id,
      work_email: details.workEmail.trim().toLowerCase(),
      full_name: details.fullName.trim(),
      display_name: displayName,
      organization: details.organization.trim() || 'Satria Business Co.',
      preferred_language: details.preferredLanguage,
    };

    const secondAttempt = await supabase
      .from('sb_profiles')
      .upsert(workEmailPayload, { onConflict: 'id' })
      .select('*')
      .single();

    if (!secondAttempt.error && secondAttempt.data) {
      return secondAttempt.data as Record<string, unknown>;
    }
    throw new Error(secondAttempt.error?.message || 'Unable to create profile in sb_profiles.');
  }

  throw new Error(firstAttempt.error?.message || 'Unable to create profile in sb_profiles.');
}

async function fetchOrInitializeProfile(authUser: User): Promise<{
  profile: UserProfile;
  error: string | null;
}> {
  const supabase = requireSupabase();

  const res = await supabase
    .from('sb_profiles')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle();

  if (res.error) {
    return {
      profile: mapProfileRow({}, authUser),
      error: res.error.message,
    };
  }

  if (res.data) {
    return {
      profile: mapProfileRow(res.data as Record<string, unknown>, authUser),
      error: null,
    };
  }

  // Profile does not exist yet (e.g., first login after email confirmation) — create it from user_metadata
  try {
    const meta = authUser.user_metadata || {};
    const created = await insertOrUpsertProfile(authUser, {
      fullName:
        (meta.full_name as string | undefined) ||
        authUser.email?.split('@')[0] ||
        'Satria Member',
      organization: (meta.organization as string | undefined) || 'Satria Business Co.',
      workEmail: authUser.email || '',
      preferredLanguage: normalizeLanguage(meta.preferred_language),
    });
    return {
      profile: mapProfileRow(created, authUser),
      error: null,
    };
  } catch (err: unknown) {
    return {
      profile: mapProfileRow({}, authUser),
      error: err instanceof Error ? err.message : 'Profile initialization failed.',
    };
  }
}

function mapProductAccessRow(row: Record<string, unknown>): ProductAccessItem {
  const joinedApp = (row.sb_ecosystem_apps as Record<string, unknown> | null) ?? null;
  const name =
    (joinedApp?.name as string | undefined) ||
    (row.app_name as string | undefined) ||
    (row.product_name as string | undefined) ||
    (row.product_code as string | undefined) ||
    (row.product_slug as string | undefined) ||
    'Connected Product';
  const slug =
    (joinedApp?.slug as string | undefined) ||
    (row.product_code as string | undefined) ||
    (row.app_code as string | undefined) ||
    (row.app_slug as string | undefined) ||
    (row.product_slug as string | undefined) ||
    name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const rawStatus =
    typeof row.access_status === 'string'
      ? row.access_status.toLowerCase()
      : typeof row.status === 'string'
        ? row.status.toLowerCase()
        : typeof row.has_access === 'boolean'
          ? row.has_access
            ? 'active'
            : 'revoked'
          : typeof row.is_active === 'boolean'
            ? row.is_active
              ? 'active'
              : 'revoked'
            : 'pending';

  const isVerifiedActive = rawStatus === 'active';

  return {
    id: String(row.id),
    appId: String(row.app_id ?? joinedApp?.id ?? row.id),
    slug,
    name,
    category:
      (joinedApp?.category as string | undefined) ||
      (row.category as string | undefined) ||
      'Satria Ecosystem',
    description:
      (joinedApp?.description as string | undefined) ||
      (row.description as string | undefined) ||
      'Authorized Satria Business Co. application workspace.',
    launchUrl:
      (joinedApp?.launch_url as string | undefined) ||
      (row.launch_url as string | undefined) ||
      null,
    oauthClientSlug:
      (joinedApp?.oauth_client_slug as string | undefined) ||
      (row.oauth_client_slug as string | undefined) ||
      null,
    accessStatus: rawStatus,
    role: String(row.role ?? 'member'),
    ssoEnabled: isVerifiedActive && (row.sso_enabled !== undefined ? Boolean(row.sso_enabled) : true),
    lastAccessedAt: (row.last_accessed_at as string | null) ?? null,
    grantedAt: (row.granted_at as string | null) ?? (row.created_at as string | null) ?? null,
  };
}

function mapSubscriptionRow(row: Record<string, unknown>): SubscriptionItem {
  const joinedApp = (row.sb_ecosystem_apps as Record<string, unknown> | null) ?? null;
  const appName =
    (joinedApp?.name as string | undefined) ||
    (row.app_name as string | undefined) ||
    (row.product_name as string | undefined) ||
    (row.plan_name as string | undefined) ||
    'Satria Product';
  const appSlug =
    (joinedApp?.slug as string | undefined) ||
    (row.app_slug as string | undefined) ||
    (row.product_slug as string | undefined) ||
    appName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return {
    id: String(row.id),
    appId: String(row.app_id ?? joinedApp?.id ?? row.id),
    appName,
    appSlug,
    planName: String(row.plan_name ?? row.plan ?? 'Standard Entitlement'),
    licenseTier: String(row.license_tier ?? row.tier ?? 'standard'),
    status: String(row.status ?? 'active'),
    licenseReference: (row.license_reference as string | null) ?? null,
    billingProvider: String(row.billing_provider ?? 'not_configured'),
    seatsAllocated: Number(row.seats_allocated ?? 1),
    renewsAt: (row.renews_at as string | null) ?? null,
    createdAt: (row.created_at as string | null) ?? null,
  };
}

async function fetchProductAccess(userId: string): Promise<{
  items: ProductAccessItem[];
  error: string | null;
}> {
  const supabase = requireSupabase();

  // Try relational select first (if sb_ecosystem_apps FK exists)
  const joined = await supabase
    .from('sb_user_product_access')
    .select('*, sb_ecosystem_apps(*)')
    .eq('user_id', userId);

  if (!joined.error) {
    return {
      items: (joined.data || []).map((row) =>
        mapProductAccessRow(row as Record<string, unknown>)
      ),
      error: null,
    };
  }

  // Fallback if sb_ecosystem_apps table or relationship does not exist in user's project
  const plain = await supabase
    .from('sb_user_product_access')
    .select('*')
    .eq('user_id', userId);

  if (plain.error) {
    const isPermissionError =
      plain.error.code === '42501' ||
      plain.error.message.toLowerCase().includes('permission denied');
    return {
      items: [],
      error: isPermissionError
        ? 'Permission denied for public.sb_user_product_access (42501). Ensure SELECT privilege is granted to authenticated and RLS policy restricts rows to auth.uid() = user_id.'
        : plain.error.message,
    };
  }

  return {
    items: (plain.data || []).map((row) => mapProductAccessRow(row as Record<string, unknown>)),
    error: null,
  };
}

async function fetchSubscriptions(userId: string): Promise<{
  items: SubscriptionItem[];
  error: string | null;
}> {
  const supabase = requireSupabase();

  const joined = await supabase
    .from('sb_subscriptions')
    .select('*, sb_ecosystem_apps(*)')
    .eq('user_id', userId);

  if (!joined.error) {
    return {
      items: (joined.data || []).map((row) =>
        mapSubscriptionRow(row as Record<string, unknown>)
      ),
      error: null,
    };
  }

  const plain = await supabase.from('sb_subscriptions').select('*').eq('user_id', userId);

  if (plain.error) {
    return { items: [], error: plain.error.message };
  }

  return {
    items: (plain.data || []).map((row) => mapSubscriptionRow(row as Record<string, unknown>)),
    error: null,
  };
}

function resolveEmailRedirectTo(): string {
  if (typeof window !== 'undefined') {
    const origin = window.location?.origin;
    if (origin && origin !== 'null' && /^https?:\/\//i.test(origin)) {
      return origin;
    }
  }
  throw new Error('Unable to determine a valid application origin for email verification redirect.');
}

export const supabaseService = {
  async signUpWithEmail(params: {
    email: string;
    password: string;
    fullName: string;
    organization: string;
    preferredLanguage: SupportedLanguage;
  }): Promise<
    | { needsEmailConfirmation: true; email: string }
    | { needsEmailConfirmation: false; snapshot: AccountSnapshot }
  > {
    const supabase = requireSupabase();
    const cleanEmail = params.email.trim().toLowerCase();
    const cleanName = params.fullName.trim();
    const cleanOrg = params.organization.trim() || 'Satria Business Co.';
    const emailRedirectTo = resolveEmailRedirectTo();

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: params.password,
      options: {
        emailRedirectTo,
        data: {
          full_name: cleanName,
          organization: cleanOrg,
          preferred_language: params.preferredLanguage,
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }
    if (!data.user) {
      throw new Error('Registration did not return a user record.');
    }

    // If Supabase issued an active session immediately (email confirmation disabled),
    // write the user's profile row into public.sb_profiles under authenticated RLS.
    if (data.session) {
      await insertOrUpsertProfile(data.user, {
        fullName: cleanName,
        organization: cleanOrg,
        workEmail: cleanEmail,
        preferredLanguage: params.preferredLanguage,
      });

      const snapshot = await this.loadAccountSnapshot(data.session);
      return { needsEmailConfirmation: false, snapshot };
    }

    // Email confirmation is enabled: profile will be created on first verified sign-in.
    return { needsEmailConfirmation: true, email: cleanEmail };
  },

  async signInWithEmail(params: { email: string; password: string }): Promise<AccountSnapshot> {
    const supabase = requireSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: params.email.trim().toLowerCase(),
      password: params.password,
    });

    if (error) {
      throw new Error(error.message);
    }
    if (!data.session) {
      throw new Error('Sign in succeeded without an active session.');
    }

    return this.loadAccountSnapshot(data.session);
  },

  async signOut(scope: 'local' | 'others' | 'global' = 'local'): Promise<void> {
    const supabase = requireSupabase();
    const { error } = await supabase.auth.signOut({ scope });
    if (error) {
      throw new Error(error.message);
    }
  },

  async loadAccountSnapshot(session: Session): Promise<AccountSnapshot> {
    const supabase = requireSupabase();
    const authUser = session.user;

    const [profileRes, accessRes, subsRes, factorsRes] = await Promise.all([
      fetchOrInitializeProfile(authUser),
      fetchProductAccess(authUser.id),
      fetchSubscriptions(authUser.id),
      supabase.auth.mfa.listFactors(),
    ]);

    const verifiedFactors =
      factorsRes.data?.totp?.filter((f) => f.status === 'verified') ?? [];

    return {
      user: {
        ...profileRes.profile,
        mfaEnabled: verifiedFactors.length > 0 || profileRes.profile.mfaEnabled,
      },
      products: accessRes.items,
      subscriptions: subsRes.items,
      sessionInfo: {
        expiresAt: session.expires_at ?? null,
        lastSignInAt: authUser.last_sign_in_at ?? null,
        provider: String(authUser.app_metadata?.provider || 'email'),
        mfaFactorCount: verifiedFactors.length,
      },
      tableDiagnostics: {
        profiles: { ok: !profileRes.error, error: profileRes.error },
        productAccess: { ok: !accessRes.error, error: accessRes.error },
        subscriptions: { ok: !subsRes.error, error: subsRes.error },
      },
    };
  },

  async updateProfile(
    userId: string,
    updates: {
      fullName: string;
      displayName: string;
      jobTitle: string;
      organization: string;
      phone: string;
      country: string;
      timezone: string;
      recoveryEmail: string;
    }
  ): Promise<void> {
    const supabase = requireSupabase();
    const { error } = await supabase
      .from('sb_profiles')
      .update({
        full_name: updates.fullName.trim(),
        display_name: updates.displayName.trim() || null,
        job_title: updates.jobTitle.trim() || null,
        organization: updates.organization.trim() || 'Satria Business Co.',
        phone: updates.phone.trim() || null,
        country: updates.country.trim() || 'Indonesia',
        timezone: updates.timezone.trim() || 'Asia/Jakarta',
        recovery_email: updates.recoveryEmail.trim().toLowerCase() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      throw new Error(error.message);
    }
  },

  async updatePreferredLanguage(userId: string, language: SupportedLanguage): Promise<void> {
    const supabase = requireSupabase();
    const { error } = await supabase
      .from('sb_profiles')
      .update({
        preferred_language: language,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      throw new Error(error.message);
    }

    await supabase.auth.updateUser({
      data: { preferred_language: language },
    });
  },

  async updatePassword(newPassword: string): Promise<void> {
    const supabase = requireSupabase();
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) {
      throw new Error(error.message);
    }
  },

  async checkAdminEligibility(session: Session | null): Promise<boolean> {
    if (!session?.access_token) {
      return false;
    }
    try {
      const response = await fetch('/api/admin/me', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });
      if (!response.ok) {
        return false;
      }
      const data = (await response.json()) as { isAdmin?: boolean };
      return Boolean(data.isAdmin);
    } catch {
      return false;
    }
  },

  async adminListProductAccess(): Promise<{
    records: AdminProductAccessRecord[];
    users: AdminDirectoryUser[];
  }> {
    const supabase = requireSupabase();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) {
      throw new Error('Authentication session required.');
    }

    const response = await fetch('/api/admin/product-access', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Unable to load product access registry.');
    }
    return {
      records: (data.records as AdminProductAccessRecord[]) ?? [],
      users: (data.users as AdminDirectoryUser[]) ?? [],
    };
  },

  async adminGrantProductAccess(params: {
    email: string;
    productCode: string;
    role: 'owner' | 'admin' | 'member' | 'viewer';
    ssoEnabled: boolean;
  }): Promise<AdminProductAccessRecord> {
    const supabase = requireSupabase();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) {
      throw new Error('Authentication session required.');
    }

    const response = await fetch('/api/admin/product-access/grant', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(params),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Unable to grant product access.');
    }
    return data.record as AdminProductAccessRecord;
  },

  async adminRevokeProductAccess(params: {
    recordId?: string;
    email?: string;
    productCode?: string;
  }): Promise<{ revokedCount: number }> {
    const supabase = requireSupabase();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) {
      throw new Error('Authentication session required.');
    }

    const response = await fetch('/api/admin/product-access/revoke', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(params),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Unable to revoke product access.');
    }
    return { revokedCount: Number(data.revokedCount ?? 0) };
  },
};
