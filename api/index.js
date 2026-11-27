// server/app.ts
import express from "express";

// src/lib/supabaseAdmin.ts
import { createClient } from "@supabase/supabase-js";
var cachedAdminClient = null;
function isSupabaseAdminConfigured() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  return Boolean(url && serviceRoleKey);
}
function getSupabaseAdmin() {
  if (cachedAdminClient) {
    return cachedAdminClient;
  }
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !serviceRoleKey) {
    throw new Error(
      "Server-side Supabase Admin is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server."
    );
  }
  cachedAdminClient = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });
  return cachedAdminClient;
}
function getSupabaseUserClient(userAccessToken) {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
  const publishableKey = (process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || "").trim();
  if (!url || !publishableKey) {
    throw new Error(
      "Authenticated Supabase client is not configured on the server (missing SUPABASE_URL or publishable key)."
    );
  }
  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    },
    global: {
      headers: {
        Authorization: `Bearer ${userAccessToken}`
      }
    }
  });
}
var UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function isUuid(value) {
  return UUID_REGEX.test(value.trim());
}
var cachedSchemaShape = null;
async function inspectTableSchema() {
  if (cachedSchemaShape) {
    return cachedSchemaShape;
  }
  const fallback = {
    columns: /* @__PURE__ */ new Set([
      "id",
      "user_id",
      "product_code",
      "access_status",
      "role",
      "sso_enabled",
      "granted_at"
    ]),
    codeColumn: "product_code",
    hasAppId: false,
    statusColumn: "access_status",
    grantedAtColumn: "granted_at",
    hasRole: true,
    hasSsoEnabled: true,
    hasProductName: false,
    profileEmailColumn: "email"
  };
  try {
    const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
    const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
    if (!url || !serviceRoleKey) {
      return fallback;
    }
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/`, {
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`
      }
    });
    if (!res.ok) {
      return fallback;
    }
    const spec = await res.json();
    const accessProps = spec.definitions?.sb_user_product_access?.properties ?? {};
    const profileProps = spec.definitions?.sb_profiles?.properties ?? {};
    const cols = new Set(Object.keys(accessProps));
    if (cols.size === 0) {
      return fallback;
    }
    const codeColumn = cols.has("product_code") ? "product_code" : cols.has("product_slug") ? "product_slug" : cols.has("app_code") ? "app_code" : cols.has("app_slug") ? "app_slug" : null;
    const statusColumn = cols.has("access_status") ? "access_status" : cols.has("status") ? "status" : "access_status";
    const grantedAtColumn = cols.has("granted_at") ? "granted_at" : cols.has("created_at") ? "created_at" : null;
    const profileEmailColumn = "work_email" in profileProps && !("email" in profileProps) ? "work_email" : "email";
    cachedSchemaShape = {
      columns: cols,
      codeColumn,
      hasAppId: cols.has("app_id"),
      statusColumn,
      grantedAtColumn,
      hasRole: cols.has("role"),
      hasSsoEnabled: cols.has("sso_enabled"),
      hasProductName: cols.has("product_name"),
      profileEmailColumn
    };
    return cachedSchemaShape;
  } catch {
    return fallback;
  }
}
async function probeTable(admin, tableName) {
  try {
    const { error } = await admin.from(tableName).select("*", { count: "exact" }).limit(0);
    if (error) {
      const detail = [error.code, error.message, error.hint].filter(Boolean).join(": ");
      return { ok: false, error: detail || `Unable to query ${tableName}` };
    }
    return { ok: true, error: null };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : `Failed to probe ${tableName}`
    };
  }
}
async function checkSupabaseAdminConnection() {
  if (!isSupabaseAdminConfigured()) {
    const notConfigured = { ok: false, error: "Supabase admin credentials not configured." };
    return {
      connected: false,
      authAdminOk: false,
      authError: notConfigured.error,
      tables: {
        sb_profiles: notConfigured,
        sb_user_product_access: notConfigured,
        sb_subscriptions: notConfigured,
        sb_ecosystem_apps: notConfigured
      }
    };
  }
  const admin = getSupabaseAdmin();
  let authAdminOk = false;
  let authError = null;
  try {
    const { error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1 });
    if (error) {
      authError = error.message;
    } else {
      authAdminOk = true;
    }
  } catch (err) {
    authError = err instanceof Error ? err.message : "Unable to reach Supabase Auth Admin API.";
  }
  const [sb_profiles, sb_user_product_access, sb_subscriptions, sb_ecosystem_apps, schema] = await Promise.all([
    probeTable(admin, "sb_profiles"),
    probeTable(admin, "sb_user_product_access"),
    probeTable(admin, "sb_subscriptions"),
    probeTable(admin, "sb_ecosystem_apps"),
    inspectTableSchema()
  ]);
  return {
    connected: authAdminOk && sb_user_product_access.ok,
    authAdminOk,
    authError,
    tables: {
      sb_profiles,
      sb_user_product_access,
      sb_subscriptions,
      sb_ecosystem_apps
    },
    productAccessColumns: Array.from(schema.columns)
  };
}
async function resolveTargetUserId(input) {
  const admin = getSupabaseAdmin();
  if (input.userId && isUuid(input.userId)) {
    const cleanId = input.userId.trim();
    const { data, error } = await admin.auth.admin.getUserById(cleanId);
    if (error || !data.user) {
      throw new Error("Target userId does not correspond to a registered SB ID account.");
    }
    return { id: data.user.id, email: data.user.email ?? null };
  }
  if (input.email) {
    const normalizedEmail = input.email.trim().toLowerCase();
    const profileLookup = await admin.from("sb_profiles").select("id, email").eq("email", normalizedEmail).maybeSingle();
    if (!profileLookup.error && profileLookup.data?.id) {
      return {
        id: String(profileLookup.data.id),
        email: profileLookup.data.email ?? normalizedEmail
      };
    }
    if (profileLookup.error && profileLookup.error.message.toLowerCase().includes("email")) {
      const workEmailLookup = await admin.from("sb_profiles").select("id, work_email").eq("work_email", normalizedEmail).maybeSingle();
      if (!workEmailLookup.error && workEmailLookup.data?.id) {
        return {
          id: String(workEmailLookup.data.id),
          email: workEmailLookup.data.work_email ?? normalizedEmail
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
  throw new Error("Target user not found. Provide a valid userId (UUID) or registered email.");
}
async function resolveAppIdentifier(input) {
  const admin = getSupabaseAdmin();
  const rawCode = (input.productCode || input.appSlug || "").trim().toLowerCase();
  if (input.appId && isUuid(input.appId)) {
    return { appId: input.appId.trim(), productCode: rawCode || null };
  }
  if (rawCode) {
    const appLookup = await admin.from("sb_ecosystem_apps").select("id, slug").eq("slug", rawCode).maybeSingle();
    if (!appLookup.error && appLookup.data?.id) {
      return { appId: String(appLookup.data.id), productCode: String(appLookup.data.slug) };
    }
    return { appId: null, productCode: rawCode };
  }
  throw new Error("Either productCode or appId (UUID) is required.");
}
async function recordAdminAuditEvent(userId, eventType, summary) {
  try {
    const admin = getSupabaseAdmin();
    await admin.from("sb_security_audit_events").insert({
      user_id: userId,
      event_type: eventType,
      summary
    });
  } catch {
  }
}
function normalizeAdminAccessRow(row, emailByUserId) {
  const joinedApp = row.sb_ecosystem_apps ?? null;
  const userId = String(row.user_id || "");
  const productCode = row.product_code || row.product_slug || row.app_code || row.app_slug || joinedApp?.slug || row.app_id || "unknown";
  const productName = row.product_name || row.app_name || joinedApp?.name || null;
  const rawStatus = typeof row.access_status === "string" ? row.access_status.toLowerCase() : typeof row.status === "string" ? row.status.toLowerCase() : typeof row.has_access === "boolean" ? row.has_access ? "active" : "revoked" : "pending";
  return {
    id: String(row.id || `${userId}:${productCode}`),
    userId,
    userEmail: emailByUserId.get(userId) || row.user_email || userId,
    productCode,
    productName,
    accessStatus: rawStatus,
    role: String(row.role ?? "member"),
    ssoEnabled: rawStatus === "active" && (row.sso_enabled !== void 0 ? Boolean(row.sso_enabled) : true),
    grantedAt: row.granted_at ?? row.created_at ?? null
  };
}
async function loadDirectoryEmailMap() {
  const admin = getSupabaseAdmin();
  const emailByUserId = /* @__PURE__ */ new Map();
  const usersMap = /* @__PURE__ */ new Map();
  const authRes = await admin.auth.admin.listUsers({ page: 1, perPage: 500 });
  if (!authRes.error && authRes.data?.users) {
    for (const u of authRes.data.users) {
      if (u.email) {
        const cleanEmail = u.email.toLowerCase();
        emailByUserId.set(u.id, cleanEmail);
        usersMap.set(u.id, {
          id: u.id,
          email: cleanEmail,
          fullName: u.user_metadata?.full_name ?? null
        });
      }
    }
  }
  const profileRes = await admin.from("sb_profiles").select("*").limit(500);
  if (!profileRes.error && profileRes.data) {
    for (const row of profileRes.data) {
      const uid = String(row.id || row.user_id || "");
      const email = (row.email || row.work_email || "").trim().toLowerCase();
      if (uid && email) {
        emailByUserId.set(uid, email);
        const existing = usersMap.get(uid);
        usersMap.set(uid, {
          id: uid,
          email,
          fullName: row.full_name ?? existing?.fullName ?? null
        });
      }
    }
  }
  const users = Array.from(usersMap.values()).sort((a, b) => a.email.localeCompare(b.email));
  return { emailByUserId, users };
}
async function adminListAllProductAccess() {
  const admin = getSupabaseAdmin();
  const schema = await inspectTableSchema();
  const { emailByUserId, users } = await loadDirectoryEmailMap();
  let query = admin.from("sb_user_product_access").select("*").limit(300);
  if (schema.grantedAtColumn) {
    query = query.order(schema.grantedAtColumn, { ascending: false });
  }
  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to fetch product access records: ${error.message}`);
  }
  const records = (data ?? []).map(
    (row) => normalizeAdminAccessRow(row, emailByUserId)
  );
  return { records, users };
}
async function adminGrantProductAccess(params) {
  const admin = getSupabaseAdmin();
  const schema = await inspectTableSchema();
  const targetUser = await resolveTargetUserId({
    userId: params.userId,
    email: params.email
  });
  const resolvedApp = await resolveAppIdentifier({
    appId: params.appId,
    productCode: params.productCode,
    appSlug: params.appSlug
  });
  const role = params.role ?? "member";
  const ssoEnabled = params.ssoEnabled ?? true;
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  const payload = {
    user_id: targetUser.id,
    [schema.statusColumn]: "active"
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
  const emailMap = /* @__PURE__ */ new Map();
  if (targetUser.email) {
    emailMap.set(targetUser.id, targetUser.email.toLowerCase());
  }
  if (resolvedApp.appId && schema.hasAppId) {
    payload.app_id = resolvedApp.appId;
    const { data, error } = await admin.from("sb_user_product_access").upsert(payload, { onConflict: "user_id,app_id" }).select("*").single();
    if (error) {
      throw new Error(`Failed to grant product access: ${error.message}`);
    }
    await recordAdminAuditEvent(
      targetUser.id,
      "product_access_granted",
      `Granted active ${role} access for ${resolvedApp.productCode || resolvedApp.appId} by ${params.actor || "admin"}`
    );
    return normalizeAdminAccessRow(data, emailMap);
  }
  const codeCol = schema.codeColumn || "product_code";
  if (!resolvedApp.productCode) {
    throw new Error("Could not resolve productCode for this table schema.");
  }
  payload[codeCol] = resolvedApp.productCode;
  const existing = await admin.from("sb_user_product_access").select("id").eq("user_id", targetUser.id).eq(codeCol, resolvedApp.productCode).maybeSingle();
  let savedRow;
  if (!existing.error && existing.data?.id) {
    const updated = await admin.from("sb_user_product_access").update(payload).eq("id", existing.data.id).select("*").single();
    if (updated.error) {
      throw new Error(`Failed to update product access: ${updated.error.message}`);
    }
    savedRow = updated.data;
  } else {
    const inserted = await admin.from("sb_user_product_access").insert(payload).select("*").single();
    if (inserted.error) {
      throw new Error(`Failed to grant product access: ${inserted.error.message}`);
    }
    savedRow = inserted.data;
  }
  await recordAdminAuditEvent(
    targetUser.id,
    "product_access_granted",
    `Granted active ${role} access for ${resolvedApp.productCode} by ${params.actor || "admin"}`
  );
  return normalizeAdminAccessRow(savedRow, emailMap);
}
async function adminRevokeProductAccess(params) {
  const admin = getSupabaseAdmin();
  const schema = await inspectTableSchema();
  const updateFields = {
    [schema.statusColumn]: "revoked"
  };
  if (schema.hasSsoEnabled) {
    updateFields.sso_enabled = false;
  }
  if (params.recordId && isUuid(params.recordId)) {
    const { data: data2, error: error2 } = await admin.from("sb_user_product_access").update(updateFields).eq("id", params.recordId.trim()).select("*");
    if (error2) {
      throw new Error(`Failed to revoke product access: ${error2.message}`);
    }
    const { emailByUserId } = await loadDirectoryEmailMap();
    const rows2 = data2 ?? [];
    for (const row of rows2) {
      await recordAdminAuditEvent(
        String(row.user_id || ""),
        "product_access_revoked",
        `Revoked product access record ${params.recordId} by ${params.actor || "admin"}`
      );
    }
    return rows2.map((row) => normalizeAdminAccessRow(row, emailByUserId));
  }
  const targetUser = await resolveTargetUserId({
    userId: params.userId,
    email: params.email
  });
  const resolvedApp = await resolveAppIdentifier({
    appId: params.appId,
    productCode: params.productCode,
    appSlug: params.appSlug
  });
  let query = admin.from("sb_user_product_access").update(updateFields).eq("user_id", targetUser.id);
  if (resolvedApp.appId && schema.hasAppId) {
    query = query.eq("app_id", resolvedApp.appId);
  } else if (resolvedApp.productCode) {
    const codeCol = schema.codeColumn || "product_code";
    query = query.eq(codeCol, resolvedApp.productCode);
  }
  const { data, error } = await query.select("*");
  if (error) {
    throw new Error(`Failed to revoke product access: ${error.message}`);
  }
  const rows = data ?? [];
  const emailMap = /* @__PURE__ */ new Map();
  if (targetUser.email) {
    emailMap.set(targetUser.id, targetUser.email.toLowerCase());
  }
  if (rows.length > 0) {
    await recordAdminAuditEvent(
      targetUser.id,
      "product_access_revoked",
      `Revoked access for ${resolvedApp.productCode || resolvedApp.appId} by ${params.actor || "admin"}`
    );
  }
  return rows.map((row) => normalizeAdminAccessRow(row, emailMap));
}
async function listUserProductAccessUnderRls(userId, userAccessToken) {
  const userClient = getSupabaseUserClient(userAccessToken);
  const joined = await userClient.from("sb_user_product_access").select("*, sb_ecosystem_apps(*)").eq("user_id", userId);
  if (!joined.error) {
    return joined.data ?? [];
  }
  const plain = await userClient.from("sb_user_product_access").select("*").eq("user_id", userId);
  if (plain.error) {
    if (plain.error.code === "42501" || plain.error.message.toLowerCase().includes("permission denied")) {
      throw new Error(
        "Permission denied for public.sb_user_product_access (42501). Grant SELECT on public.sb_user_product_access to authenticated and keep strict auth.uid() = user_id RLS."
      );
    }
    throw new Error(`Failed to fetch product access records: ${plain.error.message}`);
  }
  return plain.data ?? [];
}
async function adminListProductAccess(targetUserId) {
  const admin = getSupabaseAdmin();
  const joined = await admin.from("sb_user_product_access").select("*, sb_ecosystem_apps(*)").eq("user_id", targetUserId);
  if (!joined.error) {
    return joined.data ?? [];
  }
  const plain = await admin.from("sb_user_product_access").select("*").eq("user_id", targetUserId);
  if (plain.error) {
    if (plain.error.code === "42501" || plain.error.message.toLowerCase().includes("permission denied")) {
      throw new Error(
        "Permission denied for public.sb_user_product_access (42501). Grant SELECT on public.sb_user_product_access to service_role."
      );
    }
    throw new Error(`Failed to fetch product access records: ${plain.error.message}`);
  }
  return plain.data ?? [];
}

// src/middleware/adminAuth.ts
import crypto from "node:crypto";
function timingSafeMatch(candidate, expected) {
  const a = Buffer.from(candidate, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || a.length === 0) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}
function getAllowedAdminEmails() {
  const raw = process.env.SB_ADMIN_EMAILS || process.env.SB_ID_ADMIN_EMAILS || "";
  return new Set(
    raw.split(",").map((entry) => entry.trim().toLowerCase()).filter(Boolean)
  );
}
function getConfiguredAdminSecret() {
  return (process.env.SB_ADMIN_SECRET || process.env.SB_ID_ADMIN_SECRET || "").trim();
}
function isAuthorizedAdminEmail(user) {
  const userEmail = (user.email || "").trim().toLowerCase();
  if (!userEmail) {
    return false;
  }
  const isEmailVerified = Boolean(
    user.email_confirmed_at || user.confirmed_at
  );
  if (!isEmailVerified) {
    return false;
  }
  const allowedEmails = getAllowedAdminEmails();
  return allowedEmails.has(userEmail);
}
var requireAuthenticatedUser = async (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  if (!isSupabaseAdminConfigured()) {
    return res.status(503).json({
      error: "Server-side Supabase authentication is not configured. Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY."
    });
  }
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice("Bearer ".length).trim() : "";
  if (!bearerToken) {
    return res.status(401).json({ error: "Unauthorized: Missing Supabase session token." });
  }
  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.auth.getUser(bearerToken);
    if (error || !data.user) {
      return res.status(401).json({ error: "Unauthorized: Invalid or expired Supabase session." });
    }
    req.authUser = data.user;
    req.accessToken = bearerToken;
    return next();
  } catch (err) {
    console.error("User session verification error:", err);
    return res.status(500).json({ error: "Unable to verify user session." });
  }
};
var requireAdminAuth = async (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  if (!isSupabaseAdminConfigured()) {
    return res.status(503).json({
      error: "Server-side Supabase Admin is not configured. Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY."
    });
  }
  const configuredAdminSecret = getConfiguredAdminSecret();
  const headerSecret = req.headers["x-admin-secret"];
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice("Bearer ".length).trim() : "";
  if (headerSecret !== void 0) {
    if (typeof headerSecret !== "string" || !configuredAdminSecret || !timingSafeMatch(headerSecret.trim(), configuredAdminSecret)) {
      return res.status(401).json({ error: "Unauthorized: Invalid admin secret." });
    }
    req.adminActor = "server-admin-secret";
    return next();
  }
  if (configuredAdminSecret && bearerToken && timingSafeMatch(bearerToken, configuredAdminSecret)) {
    req.adminActor = "server-admin-secret";
    return next();
  }
  if (!bearerToken) {
    return res.status(401).json({ error: "Unauthorized: Missing admin credentials." });
  }
  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.auth.getUser(bearerToken);
    if (error || !data.user) {
      return res.status(401).json({ error: "Unauthorized: Invalid Supabase access token." });
    }
    const appRole = String(data.user.app_metadata?.role || "").toLowerCase();
    const isAppMetadataAdmin = appRole === "admin" || appRole === "super_admin";
    const isEmailAllowlisted = isAuthorizedAdminEmail(data.user);
    if (!isAppMetadataAdmin && !isEmailAllowlisted) {
      return res.status(403).json({
        error: "Forbidden: Caller does not have administrative privileges."
      });
    }
    req.adminActor = data.user.email || data.user.id;
    return next();
  } catch (err) {
    console.error("Admin verification error:", err);
    return res.status(500).json({ error: "Unable to verify admin authorization." });
  }
};

// server/app.ts
var ALLOWED_ROLES = ["owner", "admin", "member", "viewer"];
var PRODUCT_CODE_REGEX = /^[a-z0-9][a-z0-9_-]{1,63}$/i;
function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "128kb" }));
  app.get("/api/health", async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const configured = isSupabaseAdminConfigured();
    const diagnostics = configured ? await checkSupabaseAdminConnection() : null;
    res.json({
      ok: true,
      service: "sb-id",
      supabaseAdminConfigured: configured,
      supabaseConnected: diagnostics ? diagnostics.connected : false,
      authAdminOk: diagnostics ? diagnostics.authAdminOk : false,
      productAccessTableOk: diagnostics ? diagnostics.tables.sb_user_product_access.ok : false,
      adminSecretConfigured: Boolean(
        (process.env.SB_ADMIN_SECRET || process.env.SB_ID_ADMIN_SECRET || "").trim()
      ),
      adminEmailsConfigured: Boolean(
        (process.env.SB_ADMIN_EMAILS || process.env.SB_ID_ADMIN_EMAILS || "").trim()
      )
    });
  });
  app.get(
    "/api/admin/me",
    requireAuthenticatedUser,
    (req, res) => {
      const user = req.authUser;
      return res.json({
        isAdmin: isAuthorizedAdminEmail(user)
      });
    }
  );
  app.get("/api/admin/diagnostics", requireAdminAuth, async (req, res) => {
    try {
      const diagnostics = await checkSupabaseAdminConnection();
      return res.json({
        ok: diagnostics.connected,
        actor: req.adminActor,
        diagnostics
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to run Supabase admin diagnostics.";
      return res.status(500).json({ error: message });
    }
  });
  app.get(
    "/api/product-access",
    requireAuthenticatedUser,
    async (req, res) => {
      try {
        const verifiedUser = req.authUser;
        const records = await listUserProductAccessUnderRls(verifiedUser.id, req.accessToken);
        return res.json({
          userId: verifiedUser.id,
          empty: records.length === 0,
          records
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to retrieve product access records.";
        const statusCode = message.includes("(42501)") ? 403 : 500;
        return res.status(statusCode).json({ error: message });
      }
    }
  );
  app.get("/api/admin/product-access", requireAdminAuth, async (req, res) => {
    try {
      const { records, users } = await adminListAllProductAccess();
      return res.json({
        actor: req.adminActor,
        records,
        users
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to list product access records.";
      return res.status(500).json({ error: message });
    }
  });
  app.get("/api/admin/product-access/:userId", requireAdminAuth, async (req, res) => {
    try {
      const targetUserId = String(req.params.userId || "").trim();
      if (!isUuid(targetUserId)) {
        return res.status(400).json({ error: "userId must be a valid UUID." });
      }
      const records = await adminListProductAccess(targetUserId);
      return res.json({
        userId: targetUserId,
        actor: req.adminActor,
        records
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to list product access records.";
      return res.status(500).json({ error: message });
    }
  });
  app.post("/api/admin/product-access/grant", requireAdminAuth, async (req, res) => {
    try {
      const { userId, email, appId, productCode, appSlug, role, ssoEnabled } = req.body ?? {};
      if (userId !== void 0 && (typeof userId !== "string" || !isUuid(userId))) {
        return res.status(400).json({ error: "userId must be a valid UUID." });
      }
      if (email !== void 0 && (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) {
        return res.status(400).json({ error: "email must be a valid email address." });
      }
      if (!userId && !email) {
        return res.status(400).json({ error: "Either userId or email is required." });
      }
      if (appId !== void 0 && (typeof appId !== "string" || !isUuid(appId))) {
        return res.status(400).json({ error: "appId must be a valid UUID." });
      }
      const candidateCode = productCode ?? appSlug;
      if (candidateCode !== void 0 && (typeof candidateCode !== "string" || !PRODUCT_CODE_REGEX.test(candidateCode.trim()))) {
        return res.status(400).json({ error: "productCode format is invalid." });
      }
      if (!appId && !candidateCode) {
        return res.status(400).json({ error: "Either productCode or appId is required." });
      }
      if (role !== void 0 && !ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({ error: "role must be owner, admin, member, or viewer." });
      }
      if (ssoEnabled !== void 0 && typeof ssoEnabled !== "boolean") {
        return res.status(400).json({ error: "ssoEnabled must be a boolean." });
      }
      const record = await adminGrantProductAccess({
        userId: typeof userId === "string" ? userId : void 0,
        email: typeof email === "string" ? email : void 0,
        appId: typeof appId === "string" ? appId : void 0,
        productCode: typeof productCode === "string" ? productCode : void 0,
        appSlug: typeof appSlug === "string" ? appSlug : void 0,
        role,
        ssoEnabled: typeof ssoEnabled === "boolean" ? ssoEnabled : true,
        actor: req.adminActor
      });
      return res.status(200).json({
        ok: true,
        actor: req.adminActor,
        record
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to grant product access.";
      return res.status(400).json({ error: message });
    }
  });
  app.post("/api/admin/product-access/revoke", requireAdminAuth, async (req, res) => {
    try {
      const { recordId, userId, email, appId, productCode, appSlug } = req.body ?? {};
      if (recordId !== void 0) {
        if (typeof recordId !== "string" || !isUuid(recordId)) {
          return res.status(400).json({ error: "recordId must be a valid UUID." });
        }
        const records2 = await adminRevokeProductAccess({
          recordId,
          actor: req.adminActor
        });
        return res.status(200).json({
          ok: true,
          actor: req.adminActor,
          revokedCount: records2.length,
          records: records2
        });
      }
      if (userId !== void 0 && (typeof userId !== "string" || !isUuid(userId))) {
        return res.status(400).json({ error: "userId must be a valid UUID." });
      }
      if (email !== void 0 && (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) {
        return res.status(400).json({ error: "email must be a valid email address." });
      }
      if (!userId && !email) {
        return res.status(400).json({ error: "Either recordId, userId, or email is required." });
      }
      if (appId !== void 0 && (typeof appId !== "string" || !isUuid(appId))) {
        return res.status(400).json({ error: "appId must be a valid UUID." });
      }
      const candidateCode = productCode ?? appSlug;
      if (candidateCode !== void 0 && (typeof candidateCode !== "string" || !PRODUCT_CODE_REGEX.test(candidateCode.trim()))) {
        return res.status(400).json({ error: "productCode format is invalid." });
      }
      if (!appId && !candidateCode) {
        return res.status(400).json({ error: "Either recordId, productCode, or appId is required." });
      }
      const records = await adminRevokeProductAccess({
        userId: typeof userId === "string" ? userId : void 0,
        email: typeof email === "string" ? email : void 0,
        appId: typeof appId === "string" ? appId : void 0,
        productCode: typeof productCode === "string" ? productCode : void 0,
        appSlug: typeof appSlug === "string" ? appSlug : void 0,
        actor: req.adminActor
      });
      return res.status(200).json({
        ok: true,
        actor: req.adminActor,
        revokedCount: records.length,
        records
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to revoke product access.";
      return res.status(400).json({ error: message });
    }
  });
  app.use("/api", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    return res.status(404).json({ error: "API endpoint not found." });
  });
  return app;
}

// server/vercel-entry.ts
var vercel_entry_default = createApp();
export {
  vercel_entry_default as default
};
