export type SupportedLanguage = 'en' | 'id' | 'es' | 'fr' | 'de' | 'zh' | 'ar';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  displayName: string | null;
  jobTitle: string | null;
  organization: string;
  phone: string | null;
  country: string;
  timezone: string;
  avatarUrl: string | null;
  preferredLanguage: SupportedLanguage;
  mfaEnabled: boolean;
  recoveryEmail: string | null;
  lastSignInAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ProductAccessItem {
  id: string;
  appId: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  launchUrl: string | null;
  oauthClientSlug: string | null;
  accessStatus: string;
  role: string;
  ssoEnabled: boolean;
  lastAccessedAt: string | null;
  grantedAt: string | null;
}

export interface SubscriptionItem {
  id: string;
  appId: string;
  appName: string;
  appSlug: string;
  planName: string;
  licenseTier: string;
  status: string;
  licenseReference: string | null;
  billingProvider: string;
  seatsAllocated: number;
  renewsAt: string | null;
  createdAt: string | null;
}

export interface AuthSessionSummary {
  expiresAt: number | null;
  lastSignInAt: string | null;
  provider: string;
  mfaFactorCount: number;
}

export interface TableQueryStatus {
  ok: boolean;
  error: string | null;
}

export interface AccountSnapshot {
  user: UserProfile;
  products: ProductAccessItem[];
  subscriptions: SubscriptionItem[];
  sessionInfo: AuthSessionSummary;
  tableDiagnostics: {
    profiles: TableQueryStatus;
    productAccess: TableQueryStatus;
    subscriptions: TableQueryStatus;
  };
}

export interface AdminProductAccessRecord {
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

export interface AdminDirectoryUser {
  id: string;
  email: string;
  fullName: string | null;
}
