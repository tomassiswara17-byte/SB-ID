import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash'),
  authProvider: text('auth_provider').notNull().default('email'),
  fullName: text('full_name').notNull(),
  displayName: text('display_name'),
  jobTitle: text('job_title'),
  organization: text('organization').notNull().default('Satria Business Co.'),
  phone: text('phone'),
  country: text('country').notNull().default('Indonesia'),
  timezone: text('timezone').notNull().default('Asia/Jakarta'),
  avatarUrl: text('avatar_url'),
  preferredLanguage: text('preferred_language').notNull().default('en'),
  mfaEnabled: boolean('mfa_enabled').notNull().default(false),
  recoveryEmail: text('recovery_email'),
  lastSignInAt: timestamp('last_sign_in_at').defaultNow(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const ecosystemApps = pgTable('ecosystem_apps', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  launchUrl: text('launch_url').notNull(),
  oauthClientSlug: text('oauth_client_slug').notNull(),
  isCore: boolean('is_core').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userProductAccess = pgTable(
  'user_product_access',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    appId: integer('app_id')
      .references(() => ecosystemApps.id, { onDelete: 'cascade' })
      .notNull(),
    accessStatus: text('access_status').notNull().default('active'),
    role: text('role').notNull().default('member'),
    ssoEnabled: boolean('sso_enabled').notNull().default(true),
    lastAccessedAt: timestamp('last_accessed_at'),
    grantedAt: timestamp('granted_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('user_app_unique_idx').on(table.userId, table.appId)]
);

export const subscriptions = pgTable(
  'subscriptions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    appId: integer('app_id')
      .references(() => ecosystemApps.id, { onDelete: 'cascade' })
      .notNull(),
    planName: text('plan_name').notNull(),
    licenseTier: text('license_tier').notNull().default('free'),
    status: text('status').notNull().default('active'),
    licenseReference: text('license_reference'),
    billingProvider: text('billing_provider').notNull().default('not_configured'),
    seatsAllocated: integer('seats_allocated').notNull().default(1),
    renewsAt: timestamp('renews_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('user_sub_app_unique_idx').on(table.userId, table.appId)]
);

export const userSessions = pgTable('user_sessions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  sessionTokenId: text('session_token_id').notNull().unique(),
  deviceLabel: text('device_label').notNull(),
  ipHint: text('ip_hint').notNull(),
  authMethod: text('auth_method').notNull(),
  revoked: boolean('revoked').notNull().default(false),
  lastActiveAt: timestamp('last_active_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const securityAuditEvents = pgTable('security_audit_events', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  eventType: text('event_type').notNull(),
  summary: text('summary').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  productAccess: many(userProductAccess),
  subscriptions: many(subscriptions),
  sessions: many(userSessions),
  securityEvents: many(securityAuditEvents),
}));

export const ecosystemAppsRelations = relations(ecosystemApps, ({ many }) => ({
  userAccess: many(userProductAccess),
  subscriptions: many(subscriptions),
}));

export const userProductAccessRelations = relations(userProductAccess, ({ one }) => ({
  user: one(users, {
    fields: [userProductAccess.userId],
    references: [users.id],
  }),
  app: one(ecosystemApps, {
    fields: [userProductAccess.appId],
    references: [ecosystemApps.id],
  }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
  app: one(ecosystemApps, {
    fields: [subscriptions.appId],
    references: [ecosystemApps.id],
  }),
}));

export const userSessionsRelations = relations(userSessions, ({ one }) => ({
  user: one(users, {
    fields: [userSessions.userId],
    references: [users.id],
  }),
}));

export const securityAuditEventsRelations = relations(securityAuditEvents, ({ one }) => ({
  user: one(users, {
    fields: [securityAuditEvents.userId],
    references: [users.id],
  }),
}));
