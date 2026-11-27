import React, { useMemo, useState } from 'react';
import { AlertCircle, ArrowUpRight, Lock, RefreshCw, Search, ShieldOff } from 'lucide-react';
import { TranslationDictionary } from '../i18n/translations';
import type { AccountSnapshot } from '../types/sbid';

interface ProductsTabProps {
  snapshot: AccountSnapshot;
  t: TranslationDictionary;
  onRefresh: () => Promise<void>;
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

export const ProductsTab: React.FC<ProductsTabProps> = ({ snapshot, t, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'pending'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snapshot.products.filter((item) => {
      if (filter === 'active' && item.accessStatus !== 'active') return false;
      if (filter === 'pending' && item.accessStatus === 'active') return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.oauthClientSlug ?? '').toLowerCase().includes(q)
      );
    });
  }, [snapshot.products, search, filter]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  const productAccessError = snapshot.tableDiagnostics.productAccess.error;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-3xl font-semibold text-[#0B1528]">
            {t.products.title}
          </h1>
          <p className="text-sm text-[#4A5568] mt-1">{t.products.subtitle}</p>
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white border border-[#D8D0C0] hover:border-[#0A1529] text-[#0B1528] rounded-md whitespace-nowrap self-start sm:self-auto shrink-0 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#8B6D32] ${refreshing ? 'animate-spin' : ''}`} />
          <span>{t.products.refreshAccess}</span>
        </button>
      </div>

      {/* RLS Governance Notice — Strictly Read-Only */}
      <div className="bg-[#F6F2E9] border border-[#C6A25A]/45 rounded-lg p-4 flex items-start gap-3">
        <Lock className="w-4 h-4 text-[#8B6D32] mt-0.5 shrink-0" />
        <p className="text-xs sm:text-sm text-[#4A5568] leading-relaxed">{t.products.rlsNotice}</p>
      </div>

      {productAccessError && (
        <div
          role="alert"
          className="p-4 bg-[#FEF2F2] border border-[#B91C1C]/25 rounded-lg text-xs text-[#991B1B] flex items-center gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-mono">{productAccessError}</span>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6B7280] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.products.searchPlaceholder}
            className="w-full ps-10 pe-4 py-2 bg-white border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:border-[#0A1529]"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#EDE8DD] rounded-md self-start">
          {(['all', 'active', 'pending'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab
                  ? 'bg-white text-[#0B1528]'
                  : 'text-[#4A5568] hover:text-[#0B1528]'
              }`}
            >
              {tab === 'all'
                ? t.products.filterAll
                : tab === 'active'
                  ? t.products.filterActive
                  : t.products.filterPending}
            </button>
          ))}
        </div>
      </div>

      {/* Product Access Matrix or Empty State */}
      {snapshot.products.length === 0 ? (
        <div className="bg-white border border-[#E4DDD0] rounded-lg p-10 sm:p-12 text-center max-w-2xl mx-auto">
          <div className="w-11 h-11 rounded-md bg-[#FAF6EC] border border-[#C6A25A]/40 flex items-center justify-center mx-auto mb-4">
            <ShieldOff className="w-5 h-5 text-[#8B6D32]" />
          </div>
          <h2 className="font-[var(--font-display)] text-2xl font-semibold text-[#0B1528]">
            {t.products.emptyTitle}
          </h2>
          <p className="text-sm text-[#4A5568] mt-2 leading-relaxed max-w-lg mx-auto">
            {t.products.emptyState}
          </p>
          <button
            type="button"
            disabled={refreshing}
            onClick={handleRefresh}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#0A1529] hover:bg-[#132648] text-[#FAF8F3] rounded-md cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{t.products.refreshAccess}</span>
          </button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E4DDD0] rounded-lg p-10 text-center space-y-3">
          <p className="text-sm text-[#6B7280]">{t.products.filterEmptyState}</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilter('all');
            }}
            className="px-3.5 py-1.5 text-xs font-medium border border-[#D8D0C0] hover:border-[#0A1529] text-[#0B1528] rounded-md cursor-pointer"
          >
            {t.products.clearFilters}
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#E4DDD0] rounded-lg divide-y divide-[#EDE7DA]">
          {filteredProducts.map((product) => {
            const statusText =
              product.accessStatus === 'active'
                ? t.products.statusActive
                : product.accessStatus === 'revoked'
                  ? t.products.statusRevoked
                  : product.accessStatus === 'restricted'
                    ? t.products.statusRestricted
                    : t.products.statusPending;

            const statusColor =
              product.accessStatus === 'active'
                ? 'text-[#15803D]'
                : product.accessStatus === 'revoked' || product.accessStatus === 'restricted'
                  ? 'text-[#B91C1C]'
                  : 'text-[#B45309]';

            const canLaunch =
              product.accessStatus === 'active' &&
              product.ssoEnabled &&
              isSafeHttpUrl(product.launchUrl);

            return (
              <div
                key={product.id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-base font-semibold text-[#0B1528]">{product.name}</h2>
                    <span className="text-xs text-[#6B7280]">{product.category}</span>
                    <span aria-hidden="true" className="text-[#D8D0C0]">·</span>
                    <span className={`text-xs font-medium ${statusColor}`}>{statusText}</span>
                  </div>

                  <p className="text-sm text-[#4A5568] leading-relaxed">{product.description}</p>

                  <div className="pt-1 flex flex-wrap items-center gap-2.5 text-xs text-[#6B7280]">
                    <span>
                      {t.products.roleLabel}:{' '}
                      <strong className="font-medium text-[#0B1528] capitalize">
                        {product.role}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.products.ssoLabel}:{' '}
                      <strong className="font-medium text-[#0B1528]">
                        {product.ssoEnabled ? 'ON' : 'OFF'}
                      </strong>
                    </span>
                    {product.oauthClientSlug && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{product.oauthClientSlug}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {product.lastAccessedAt
                        ? `${t.products.lastAccessed}: ${new Date(product.lastAccessedAt).toLocaleDateString()}`
                        : t.products.neverAccessed}
                    </span>
                  </div>
                </div>

                {canLaunch && (
                  <a
                    href={product.launchUrl!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-[#0A1529] text-[#FAF8F3] hover:bg-[#132648] whitespace-nowrap self-start lg:self-center shrink-0"
                  >
                    <span>{t.products.launchSso}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
