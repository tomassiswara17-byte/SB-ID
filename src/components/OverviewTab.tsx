import React, { useState } from 'react';
import { AlertCircle, ArrowUpRight, ShieldAlert, ShieldCheck } from 'lucide-react';
import { TranslationDictionary } from '../i18n/translations';
import type { AccountSnapshot } from '../types/sbid';

export type DashboardTab =
  | 'overview'
  | 'profile'
  | 'products'
  | 'subscriptions'
  | 'preferences'
  | 'security'
  | 'architecture'
  | 'admin';

interface OverviewTabProps {
  snapshot: AccountSnapshot;
  t: TranslationDictionary;
  onNavigate: (tab: DashboardTab) => void;
}

function isSafeHttpUrl(value: string | null): value is string {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ snapshot, t, onNavigate }) => {
  const [avatarError, setAvatarError] = useState(false);

  const activeProductsCount = snapshot.products.filter((p) => p.accessStatus === 'active').length;
  const activeLicensesCount = snapshot.subscriptions.filter((s) => s.status === 'active').length;

  const avatarSrc =
    snapshot.user.avatarUrl || '/src/assets/images/avatar_executive_member_1795338776789.jpg';

  const initials = snapshot.user.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const diagnosticWarnings = [
    snapshot.tableDiagnostics.profiles.error
      ? `sb_profiles: ${snapshot.tableDiagnostics.profiles.error}`
      : null,
    snapshot.tableDiagnostics.productAccess.error
      ? `sb_user_product_access: ${snapshot.tableDiagnostics.productAccess.error}`
      : null,
    snapshot.tableDiagnostics.subscriptions.error
      ? `sb_subscriptions: ${snapshot.tableDiagnostics.subscriptions.error}`
      : null,
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-8">
      {diagnosticWarnings.length > 0 && (
        <div
          role="alert"
          className="p-4 bg-[#FFFBEB] border border-[#B45309]/30 rounded-lg text-xs text-[#92400E] space-y-1"
        >
          {diagnosticWarnings.map((warning) => (
            <div key={warning} className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="font-mono">{warning}</span>
            </div>
          ))}
        </div>
      )}

      {/* Executive Identity Header Card */}
      <section className="bg-white border border-[#E4DDD0] rounded-lg p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-center gap-5">
          {!avatarError ? (
            <img
              src={avatarSrc}
              alt={snapshot.user.fullName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-16 h-16 rounded-md object-cover border border-[#D8D0C0] shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-md bg-[#0A1529] text-[#D6B87C] flex items-center justify-center font-[var(--font-display)] text-2xl font-semibold shrink-0">
              {initials || 'SB'}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#8B6D32] mb-1">{t.overview.welcomePrefix}</p>
            <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold text-[#0B1528] truncate">
              {snapshot.user.fullName}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#4A5568]">
              <span>{snapshot.user.email}</span>
              <span aria-hidden="true">·</span>
              <span>{snapshot.user.organization}</span>
              {snapshot.user.jobTitle && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{snapshot.user.jobTitle}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="border-t md:border-t-0 md:border-s border-[#E4DDD0] pt-4 md:pt-0 md:ps-6 shrink-0">
          <div className="text-xs text-[#6B7280] mb-1">{t.overview.uidLabel}</div>
          <div className="font-mono text-xs text-[#0B1528] tabular-nums select-all">
            {snapshot.user.id}
          </div>
        </div>
      </section>

      {/* 4-Column Metric Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E4DDD0] rounded-lg p-5">
          <div className="text-xs text-[#6B7280] mb-2">{t.overview.connectedApps}</div>
          <div className="text-3xl font-semibold text-[#0B1528] tabular-nums">
            {activeProductsCount}
            <span className="text-sm font-normal text-[#6B7280]"> / {snapshot.products.length}</span>
          </div>
        </div>

        <div className="bg-white border border-[#E4DDD0] rounded-lg p-5">
          <div className="text-xs text-[#6B7280] mb-2">{t.overview.activeLicenses}</div>
          <div className="text-3xl font-semibold text-[#0B1528] tabular-nums">
            {activeLicensesCount}
          </div>
        </div>

        <div className="bg-white border border-[#E4DDD0] rounded-lg p-5">
          <div className="text-xs text-[#6B7280] mb-2">{t.overview.sessionStatus}</div>
          <div className="text-2xl font-semibold text-[#15803D]">{t.overview.sessionActive}</div>
        </div>

        <div className="bg-white border border-[#E4DDD0] rounded-lg p-5">
          <div className="text-xs text-[#6B7280] mb-2">{t.overview.securityPosture}</div>
          <div className="flex items-center gap-2">
            {snapshot.user.mfaEnabled ? (
              <>
                <ShieldCheck className="w-5 h-5 text-[#15803D] shrink-0" />
                <span className="text-xl font-semibold text-[#15803D]">
                  {t.overview.mfaProtected}
                </span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-5 h-5 text-[#B45309] shrink-0" />
                <span className="text-xl font-semibold text-[#B45309]">
                  {t.overview.mfaNotEnrolled}
                </span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Two-Column Ecosystem & Subscriptions Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Product Access List */}
        <section className="lg:col-span-7 bg-white border border-[#E4DDD0] rounded-lg">
          <div className="p-6 border-b border-[#EDE7DA] flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#0B1528]">
                {t.overview.ecosystemAppsTitle}
              </h2>
              <p className="text-xs text-[#4A5568] mt-1">{t.overview.ecosystemAppsDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="text-xs font-medium text-[#8B6D32] hover:text-[#0B1528] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.overview.manageAllApps}
            </button>
          </div>

          {snapshot.products.length === 0 ? (
            <div className="p-6 text-sm text-[#6B7280]">{t.overview.noProductsYet}</div>
          ) : (
            <div className="divide-y divide-[#EDE7DA]">
              {snapshot.products.map((product) => {
                const canLaunch =
                  product.accessStatus === 'active' &&
                  product.ssoEnabled &&
                  isSafeHttpUrl(product.launchUrl);

                return (
                  <div
                    key={product.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-[#FAF8F3]/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-sm font-semibold text-[#0B1528] truncate">
                          {product.name}
                        </h3>
                        <span className="text-xs text-[#6B7280]">{product.category}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#4A5568]">
                        <span className="capitalize">{product.role}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            product.ssoEnabled ? 'text-[#15803D] font-medium' : 'text-[#6B7280]'
                          }
                        >
                          {product.ssoEnabled ? t.overview.ssoReady : t.overview.ssoPaused}
                        </span>
                        {product.oauthClientSlug && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-[11px] text-[#6B7280]">
                              {product.oauthClientSlug}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {canLaunch && (
                      <a
                        href={product.launchUrl!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#D8D0C0] text-[#0B1528] hover:border-[#0A1529] whitespace-nowrap shrink-0"
                      >
                        <span>{t.overview.launchApp}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Subscriptions Summary */}
        <section className="lg:col-span-5 bg-white border border-[#E4DDD0] rounded-lg">
          <div className="p-6 border-b border-[#EDE7DA] flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#0B1528]">
                {t.overview.subscriptionsTitle}
              </h2>
              <p className="text-xs text-[#4A5568] mt-1">{t.overview.subscriptionsDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('subscriptions')}
              className="text-xs font-medium text-[#8B6D32] hover:text-[#0B1528] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.overview.viewSubscriptions}
            </button>
          </div>

          {snapshot.subscriptions.length === 0 ? (
            <div className="p-6 text-sm text-[#6B7280]">{t.overview.noSubscriptionsYet}</div>
          ) : (
            <div className="divide-y divide-[#EDE7DA]">
              {snapshot.subscriptions.map((sub) => (
                <div key={sub.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#0B1528] truncate">{sub.appName}</div>
                    <div className="text-xs text-[#6B7280] mt-0.5">
                      {sub.planName} · <span className="capitalize">{sub.licenseTier}</span>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-medium whitespace-nowrap ${
                      sub.status === 'active' ? 'text-[#15803D]' : 'text-[#6B7280]'
                    }`}
                  >
                    {sub.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
