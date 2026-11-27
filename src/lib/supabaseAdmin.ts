import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedAdminClient: SupabaseClient | null = null;

export function isSupabaseAdminConfigured(): boolean {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return Boolean(url && serviceRoleKey);
}

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedAdminClient) {
    return cachedAdminClient;
  }

  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!url || !serviceRoleKey) {
    throw new Error(
      'Server-side Supabase Admin is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server.'
    );
  }

  cachedAdminClient = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  return cachedAdminClient;
}

export function getSupabaseUserClient(userAccessToken: string): SupabaseClient {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const publishableKey = (
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!url || !publishableKey) {
    throw new Error(
      'Authenticated Supabase client is not configured on the server (missing SUPABASE_URL or publishable key).'
    );
  }

  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${userAccessToken}`,
      },
    },
  });
}

export type AdminProductRole = 'owner' | 'admin' | 'member' | 'viewer';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

export interface TableHealthStatus {
  ok: boolean;
  error: string | null;
}

export interface SupabaseAdminDiagnostics {
  connected: boolean;
  authAdminOk: boolean;
  authError: string | null;
  tables: {
    sb_profiles: TableHealthStatus;
    sb_user_product_access: TableHealthStatus;
    sb_subscriptions: TableHealthStatus;
    sb_ecosystem_apps: TableHealthStatus;
  };
  productAccessColumns?: string[];
}

interface ProductAccessSchemaShape {
  columns: Set<string>;
  codeColumn: 'product_code' | 'product_slug' | 'app_code' | 'app_slug' | null;
  hasAppId: boolean;
  statusColumn: 'access_status' | 'status';
  grantedAtColumn: 'granted_at' | 'created_at' | null;
  hasRole: boolean;
  hasSsoEnabled: boolean;
  hasProductName: boolean;
  profileEmailColumn: 'email' | 'work_email';
}

let cachedSchemaShape: ProductAccessSchemaShape | null = null;

async function inspectTableSchema(): Promise<ProductAccessSchemaShape> {
  if (cachedSchemaShape) {
    return cachedSchemaShape;
  }

  const fallback: ProductAccessSchemaShape = {
    columns: new Set([
      'id',
      'user_id',
      'product_code',
      'access_status',
      'role',
      'sso_enabled',
      'granted_at',
    ]),
    codeColumn: 'product_code',
    hasAppId: false,
    statusColumn: 'access_status',
    grantedAtColumn: 'granted_at',
    hasRole: true,
    hasSsoEnabled: true,
    hasProductName: false,
    profileEmailColumn: 'email',
  };

  try {
    const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
    const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
    if (!url || !serviceRoleKey) {
      return fallback;
    }

    const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/`, {
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
    });
    if (!res.ok) {
      return fallback;
    }

    const spec = (await res.json()) as {
      definitions?: Record<string, { properties?: Record<string, unknown> }>;
    };

    const accessProps = spec.definitions?.sb_user_product_access?.properties ?? {};
    const profileProps = spec.definitions?.sb_profiles?.properties ?? {};
    const cols = new Set(Object.keys(accessProps));

    if (cols.size === 0) {
      return fallback;
    }

    const codeColumn = cols.has('product_code')
      ? 'product_code'
      : cols.has('product_slug')
        ? 'product_slug'
        : cols.has('app_code')
          ? 'app_code'
          : cols.has('app_slug')
            ? 'app_slug'
            : null;

    const statusColumn = cols.has('access_status')
      ? 'access_status'
      : cols.has('status')
        ? 'status'
        : 'access_status';

    const grantedAtColumn = cols.has('granted_at')
      ? 'granted_at'
      : cols.has('created_at')
        ? 'created_at'
        : null;

    const profileEmailColumn = 'work_email' in profileProps && !('email' in profileProps)
      ? 'work_email'
      : 'email';

    cachedSchemaShape = {
      columns: cols,
      codeColumn,
      hasAppId: cols.has('app_id'),
      statusColumn,
      grantedAtColumn,
      hasRole: cols.has('role'),
      hasSsoEnabled: cols.has('sso_enabled'),
      hasProductName: cols.has('product_name'),
      profileEmailColumn,
    };

    return cachedSchemaShape;
  } catch {
    return fallback;
  }
}

async function probeTable(admin: SupabaseClient, tableName: string): Promise<TableHealthStatus> {
  try {
    const { error } = await admin.from(tableName).select('*', { count: 'exact' }).limit(0);
    if (error) {
      const detail = [error.code, error.message, error.hint].filter(Boolean).join(': ');
      return { ok: false, error: detail || `Unable to query ${tableName}` };
    }
    return { ok: true, error: null };
  } catch (err: unknown) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : `Failed to probe ${tableName}`,
    };
  }
}

export async function checkSupabaseAdminConnection(): Promise<SupabaseAdminDiagnostics> {
  if (!isSupabaseAdminConfigured()) {
    const notConfigured = { ok: false, error: 'Supabase admin credentials not configured.' };
    return {
      connected: false,
      authAdminOk: false,
      authError: notConfigured.error,
      tables: {
        sb_profiles: notConfigured,
        sb_user_product_access: notConfigured,
        sb_subscriptions: notConfigured,
        sb_ecosystem_apps: notConfigured,
      },
    };
  }

  const admin = getSupabaseAdmin();

  let authAdminOk = false;
  let authError: string | null = null;
  try {
    const { error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1 });
    if (error) {
      authError = error.message;
    } else {
      authAdminOk = true;
    }
  } catch (err: unknown) {
    authError = err instanceof Error ? err.message : 'Unable to reach Supabase Auth Admin API.';
  }

  const [sb_profiles, sb_user_product_access, sb_subscriptions, sb_ecosystem_apps, schema] =
    await Promise.all([
      probeTable(admin, 'sb_profiles'),
      probeTable(admin, 'sb_user_product_access'),
      probeTable(admin, 'sb_subscriptions'),
      probeTable(admin, 'sb_ecosystem_apps'),
      inspectTableSchema(),
    ]);

  return {
    connected: authAdminOk && sb_user_product_access.ok,
    authAdminOk,
    authError,
    tables: {
      sb_profiles,
      sb_user_product_access,
      sb_subscriptions,
      sb_ecosystem_apps,
    },
    productAccessColumns: Array.from(schema.columns),
  };
}

export async function resolveTargetUserId(input: {
  userId?: string;
  email?: string;
}): Promise<{ id: string; email: string | null }> {
  const admin = getSupabaseAdmin();

  if (input.userId && isUuid(input.userId)) {
    const cleanId = input.userId.trim();
    const { data, error } = await admin.auth.admin.getUserById(cleanId);
    if (error || !data.user) {
      throw new Error('Target userId does not correspond to a registered SB ID account.');
    }
    return { id: data.user.id, email: data.user.email ?? null };
  }

  if (input.email) {
    const normalizedEmail = input.email.trim().toLowerCase();

    const profileLookup = await admin
      .from('sb_profiles')
      .select('id, email')
      .eq('email', normalizedEmail)
      .maybeSingle();

    if (!profileLookup.error && profileLookup.data?.id) {
      return {
        id: String(profileLookup.data.id),
        email: (profileLookup.data.email as string | undefined) ?? normalizedEmail,
      };
    }

    if (profileLookup.error && profileLookup.error.message.toLowerCase().includes('email')) {
      const workEmailLookup = await admin
        .from('sb_profiles')
        .select('id, work_email')
        .eq('work_email', normalizedEmail)
        .maybeSingle();

      if (!workEmailLookup.error && workEmailLookup.data?.id) {
        return {
          id: String(workEmailLookup.data.id),
          email: (workEmailLookup.data.work_email as string | undefined) ?? normalizedEmail,
        };
      }
    }

    for (let page = 1; page <= 5; page += 1) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
      if (error) {
        throw new Error(`Unable to look up target user: ${error.message}`);
      }
      const matched = data.users.find((u) => u.email?.toLowerCase() === normalizedEmail);
      if (matched) {
        return { id: matched.id, email: matched.email ?? normalizedEmail };
      }
      if (data.users.length < 200) {
        break;
      }
    }
  }

  throw new Error('Target user not found. Provide a valid userId (UUID) or registered email.');
}

async function resolveAppIdentifier(input: {
  appId?: string;
  productCode?: string;
  appSlug?: string;
}): Promise<{ appId: string | null; productCode: string | null }> {
  const admin = getSupabaseAdmin();
  const rawCode = (input.productCode || input.appSlug || '').trim().toLowerCase();

  if (input.appId && isUuid(input.appId)) {
    return { appId: input.appId.trim(), productCode: rawCode || null };
  }

  if (rawCode) {
    const appLookup = await admin
      .from('sb_ecosystem_apps')
      .select('id, slug')
      .eq('slug', rawCode)
      .maybeSingle();

    if (!appLookup.error && appLookup.data?.id) {
      return { appId: String(appLookup.data.id), productCode: String(appLookup.data.slug) };
    }
    return { appId: null, productCode: rawCode };
  }

  throw new Error('Either productCode or appId (UUID) is required.');
}

async function recordAdminAuditEvent(
  userId: string,
  eventType: string,
  summary: string
): Promise<void> {
  try {
    const admin = getSupabaseAdmin();
    await admin.from('sb_security_audit_events').insert({
      user_id: userId,
      event_type: eventType,
      summary,
    });
  } catch {
    // Audit logging is best-effort if sb_security_audit_events does not exist
  }
}

export interface AdminAccessRow {
  id: string;
  userId: string;
  userEmail: string;
  productCode: string;
  productName: string | null;
  accessStatus: string;
  role: string;
  ssoEnabled: boolean;
  grantedAt: string | null;
}

export interface AdminUserOption {
  id: string;
  email: string;
  fullName: string | null;
}

function normalizeAdminAccessRow(
  row: Record<string, unknown>,
  emailByUserId: Map<string, string>
): AdminAccessRow {
  const joinedApp = (row.sb_ecosystem_apps as Record<string, unknown> | null) ?? null;
  const userId = String(row.user_id || '');
  const productCode =
    (row.product_code as string | undefined) ||
    (row.product_slug as string | undefined) ||
    (row.app_code as string | undefined) ||
    (row.app_slug as string | undefined) ||
    (joinedApp?.slug as string | undefined) ||
    (row.app_id as string | undefined) ||
    'unknown';
  const productName =
    (row.product_name as string | undefined) ||
    (row.app_name as string | undefined) ||
    (joinedApp?.name as string | undefined) ||
    null;

  const rawStatus =
    typeof row.access_status === 'string'
      ? row.access_status.toLowerCase()
      : typeof row.status === 'string'
        ? row.status.toLowerCase()
        : typeof row.has_access === 'boolean'
          ? row.has_access
            ? 'active'
            : 'revoked'
          : 'pending';

  return {
    id: String(row.id || `${userId}:${productCode}`),
    userId,
    userEmail: emailByUserId.get(userId) || (row.user_email as string | undefined) || userId,
    productCode,
    productName,
    accessStatus: rawStatus,
    role: String(row.role ?? 'member'),
    ssoEnabled: rawStatus === 'active' && (row.sso_enabled !== undefined ? Boolean(row.sso_enabled) : true),
    grantedAt:
      (row.granted_at as string | null) ??
      (row.created_at as string | null) ??
      null,
  };
}

async function loadDirectoryEmailMap(): Promise<{
  emailByUserId: Map<string, string>;
  users: AdminUserOption[];
}> {
  const admin = getSupabaseAdmin();
  const emailByUserId = new Map<string, string>();
  const usersMap = new Map<string, AdminUserOption>();

  const authRes = await admin.auth.admin.listUsers({ page: 1, perPage: 500 });
  if (!authRes.error && authRes.data?.users) {
    for (const u of authRes.data.users) {
      if (u.email) {
        const cleanEmail = u.email.toLowerCase();
        emailByUserId.set(u.id, cleanEmail);
        usersMap.set(u.id, {
          id: u.id,
          email: cleanEmail,
          fullName: (u.user_metadata?.full_name as string | undefined) ?? null,
        });
      }
    }
  }

  const profileRes = await admin.from('sb_profiles').select('*').limit(500);
  if (!profileRes.error && profileRes.data) {
    for (const row of profileRes.data as Record<string, unknown>[]) {
      const uid = String(row.id || row.user_id || '');
      const email = ((row.email as string | undefined) || (row.work_email as string | undefined) || '')
        .trim()
        .toLowerCase();
      if (uid && email) {
        emailByUserId.set(uid, email);
        const existing = usersMap.get(uid);
        usersMap.set(uid, {
          id: uid,
          email,
          fullName: (row.full_name as string | undefined) ?? existing?.fullName ?? null,
        });
      }
    }
  }

  const users = Array.from(usersMap.values()).sort((a, b) => a.email.localeCompare(b.email));
  return { emailByUserId, users };
}

export async function adminListAllProductAccess(): Promise<{
  records: AdminAccessRow[];
  users: AdminUserOption[];
}> {
  const admin = getSupabaseAdmin();
  const schema = await inspectTableSchema();
  const { emailByUserId, users } = await loadDirectoryEmailMap();

  let query = admin.from('sb_user_product_access').select('*').limit(300);
  if (schema.grantedAtColumn) {
    query = query.order(schema.grantedAtColumn, { ascending: false });
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to fetch product access records: ${error.message}`);
  }

  const records = (data ?? []).map((row) =>
    normalizeAdminAccessRow(row as Record<string, unknown>, emailByUserId)
  );
  return { records, users };
}

export async function adminGrantProductAccess(params: {
  userId?: string;
  email?: string;
  appId?: string;
  productCode?: string;
  appSlug?: string;
  role?: AdminProductRole;
  ssoEnabled?: boolean;
  actor?: string;
}): Promise<AdminAccessRow> {
  const admin = getSupabaseAdmin();
  const schema = await inspectTableSchema();

  const targetUser = await resolveTargetUserId({
    userId: params.userId,
    email: params.email,
  });
  const resolvedApp = await resolveAppIdentifier({
    appId: params.appId,
    productCode: params.productCode,
    appSlug: params.appSlug,
  });

  const role: AdminProductRole = params.role ?? 'member';
  const ssoEnabled = params.ssoEnabled ?? true;
  const nowIso = new Date().toISOString();

  const payload: Record<string, unknown> = {
    user_id: targetUser.id,
    [schema.statusColumn]: 'active',
  };
  if (schema.grantedAtColumn) {
    payload[schema.grantedAtColumn] = nowIso;
  }
  if (schema.hasRole) {
    payload.role = role;
  }
  if (schema.hasSsoEnabled) {
    payload.sso_enabled = ssoEnabled;
  }

  const emailMap = new Map<string, string>();
  if (targetUser.email) {
    emailMap.set(targetUser.id, targetUser.email.toLowerCase());
  }

  if (resolvedApp.appId && schema.hasAppId) {
    payload.app_id = resolvedApp.appId;
    const { data, error } = await admin
      .from('sb_user_product_access')
      .upsert(payload, { onConflict: 'user_id,app_id' })
      .select('*')
      .single();

    if (error) {
      throw new Error(`Failed to grant product access: ${error.message}`);
    }

    await recordAdminAuditEvent(
      targetUser.id,
      'product_access_granted',
      `Granted active ${role} access for ${resolvedApp.productCode || resolvedApp.appId} by ${params.actor || 'admin'}`
    );
    return normalizeAdminAccessRow(data as Record<string, unknown>, emailMap);
  }

  const codeCol = schema.codeColumn || 'product_code';
  if (!resolvedApp.productCode) {
    throw new Error('Could not resolve productCode for this table schema.');
  }
  payload[codeCol] = resolvedApp.productCode;

  // Check if row already exists for (user_id, codeCol) to support both unique-indexed and non-unique tables cleanly
  const existing = await admin
    .from('sb_user_product_access')
    .select('id')
    .eq('user_id', targetUser.id)
    .eq(codeCol, resolvedApp.productCode)
    .maybeSingle();

  let savedRow: Record<string, unknown>;
  if (!existing.error && existing.data?.id) {
    const updated = await admin
      .from('sb_user_product_access')
      .update(payload)
      .eq('id', existing.data.id)
      .select('*')
      .single();
    if (updated.error) {
      throw new Error(`Failed to update product access: ${updated.error.message}`);
    }
    savedRow = updated.data as Record<string, unknown>;
  } else {
    const inserted = await admin
      .from('sb_user_product_access')
      .insert(payload)
      .select('*')
      .single();
    if (inserted.error) {
      throw new Error(`Failed to grant product access: ${inserted.error.message}`);
    }
    savedRow = inserted.data as Record<string, unknown>;
  }

  await recordAdminAuditEvent(
    targetUser.id,
    'product_access_granted',
    `Granted active ${role} access for ${resolvedApp.productCode} by ${params.actor || 'admin'}`
  );
  return normalizeAdminAccessRow(savedRow, emailMap);
}

export async function adminRevokeProductAccess(params: {
  recordId?: string;
  userId?: string;
  email?: string;
  appId?: string;
  productCode?: string;
  appSlug?: string;
  actor?: string;
}): Promise<AdminAccessRow[]> {
  const admin = getSupabaseAdmin();
  const schema = await inspectTableSchema();

  const updateFields: Record<string, unknown> = {
    [schema.statusColumn]: 'revoked',
  };
  if (schema.hasSsoEnabled) {
    updateFields.sso_enabled = false;
  }

  if (params.recordId && isUuid(params.recordId)) {
    const { data, error } = await admin
      .from('sb_user_product_access')
      .update(updateFields)
      .eq('id', params.recordId.trim())
      .select('*');

    if (error) {
      throw new Error(`Failed to revoke product access: ${error.message}`);
    }

    const { emailByUserId } = await loadDirectoryEmailMap();
    const rows = (data ?? []) as Record<string, unknown>[];
    for (const row of rows) {
      await recordAdminAuditEvent(
        String(row.user_id || ''),
        'product_access_revoked',
        `Revoked product access record ${params.recordId} by ${params.actor || 'admin'}`
      );
    }
    return rows.map((row) => normalizeAdminAccessRow(row, emailByUserId));
  }

  const targetUser = await resolveTargetUserId({
    userId: params.userId,
    email: params.email,
  });
  const resolvedApp = await resolveAppIdentifier({
    appId: params.appId,
    productCode: params.productCode,
    appSlug: params.appSlug,
  });

  let query = admin
    .from('sb_user_product_access')
    .update(updateFields)
    .eq('user_id', targetUser.id);

  if (resolvedApp.appId && schema.hasAppId) {
    query = query.eq('app_id', resolvedApp.appId);
  } else if (resolvedApp.productCode) {
    const codeCol = schema.codeColumn || 'product_code';
    query = query.eq(codeCol, resolvedApp.productCode);
  }

  const { data, error } = await query.select('*');
  if (error) {
    throw new Error(`Failed to revoke product access: ${error.message}`);
  }

  const rows = (data ?? []) as Record<string, unknown>[];
  const emailMap = new Map<string, string>();
  if (targetUser.email) {
    emailMap.set(targetUser.id, targetUser.email.toLowerCase());
  }
  if (rows.length > 0) {
    await recordAdminAuditEvent(
      targetUser.id,
      'product_access_revoked',
      `Revoked access for ${resolvedApp.productCode || resolvedApp.appId} by ${params.actor || 'admin'}`
    );
  }
  return rows.map((row) => normalizeAdminAccessRow(row, emailMap));
}

export async function listUserProductAccessUnderRls(userId: string, userAccessToken: string) {
  const userClient = getSupabaseUserClient(userAccessToken);
  const joined = await userClient
    .from('sb_user_product_access')
    .select('*, sb_ecosystem_apps(*)')
    .eq('user_id', userId);

  if (!joined.error) {
    return joined.data ?? [];
  }

  const plain = await userClient
    .from('sb_user_product_access')
    .select('*')
    .eq('user_id', userId);

  if (plain.error) {
    if (
      plain.error.code === '42501' ||
      plain.error.message.toLowerCase().includes('permission denied')
    ) {
      throw new Error(
        'Permission denied for public.sb_user_product_access (42501). Grant SELECT on public.sb_user_product_access to authenticated and keep strict auth.uid() = user_id RLS.'
      );
    }
    throw new Error(`Failed to fetch product access records: ${plain.error.message}`);
  }
  return plain.data ?? [];
}

export async function adminListProductAccess(targetUserId: string) {
  const admin = getSupabaseAdmin();
  const joined = await admin
    .from('sb_user_product_access')
    .select('*, sb_ecosystem_apps(*)')
    .eq('user_id', targetUserId);

  if (!joined.error) {
    return joined.data ?? [];
  }

  const plain = await admin
    .from('sb_user_product_access')
    .select('*')
    .eq('user_id', targetUserId);

  if (plain.error) {
    if (
      plain.error.code === '42501' ||
      plain.error.message.toLowerCase().includes('permission denied')
    ) {
      throw new Error(
        'Permission denied for public.sb_user_product_access (42501). Grant SELECT on public.sb_user_product_access to service_role.'
      );
    }
    throw new Error(`Failed to fetch product access records: ${plain.error.message}`);
  }
  return plain.data ?? [];
}
